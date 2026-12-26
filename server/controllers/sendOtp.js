import bcrypt from 'bcryptjs';
import pool, { isPostgres } from '../db.js';
import { createCode, ensureOtpTable, hashCode, normalizeEmail } from './otpStore.js';
import { sendVerificationEmail } from '../services/mailer.js';

async function deliver(req, res, resend = false) {
  const email = normalizeEmail(req.body?.email);
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const password = req.body?.password;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      (!resend && (!name || name.length > 100 || typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72))) {
    return res.status(400).json({ error: 'Enter a valid email, name and password of at least 8 characters (maximum 72 bytes).' });
  }
  let conn, otpHash;
  try {
    await ensureOtpTable();
    conn = await pool.getConnection();
    await conn.beginTransaction();
    if (isPostgres) await conn.query('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', [email]);
    const [users] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);
    if (users.length) {
      await conn.rollback();
      return res.status(409).json({ error: 'This email is already registered. Please sign in.' });
    }
    const [pending] = await conn.query('SELECT *, TIMESTAMPDIFF(SECOND, sent_at, UTC_TIMESTAMP()) AS seconds_since_send FROM pending_registrations WHERE email = ? FOR UPDATE', [email]);
    const previous = pending[0];
    if (resend && !previous) {
      await conn.rollback();
      return res.status(400).json({ error: 'Please return to signup and enter your details again.' });
    }
    if (previous && previous.seconds_since_send < 60) {
      await conn.rollback();
      return res.status(429).json({ error: 'Please wait 60 seconds before requesting another email.' });
    }
    const otp = createCode();
    otpHash = hashCode(email, otp);
    const passwordHash = resend ? previous.password_hash : await bcrypt.hash(password, 12);
    await conn.query(`INSERT INTO pending_registrations (email,name,password_hash,otp_hash,expires_at,sent_at,attempts)
      VALUES (?,?,?,?,DATE_ADD(UTC_TIMESTAMP(), INTERVAL 10 MINUTE),UTC_TIMESTAMP(),0)
      ON DUPLICATE KEY UPDATE name=VALUES(name),password_hash=VALUES(password_hash),otp_hash=VALUES(otp_hash),
      expires_at=VALUES(expires_at),sent_at=VALUES(sent_at),attempts=0`,
      [email, resend ? previous.name : name, passwordHash, otpHash]);
    await conn.commit();
    conn.release(); conn = null;
    try {
      await sendVerificationEmail(email, otp);
    } catch (error) {
      console.error('[OTP] Email delivery failed:', error.code || error.message);
      await pool.query('DELETE FROM pending_registrations WHERE email=? AND otp_hash=?', [email, otpHash]);
      return res.status(503).json({ error: 'Verification email could not be sent. Please try again shortly or contact support.' });
    }
    return res.json({ success: true, email, expiresIn: 600, resendAfter: 60 });
  } catch (error) {
    if (conn) await conn.rollback().catch(() => {});
    console.error('[OTP] Registration error:', error.code || error.message);
    return res.status(503).json({ error: 'Registration is temporarily unavailable. Please try again.' });
  } finally { if (conn) conn.release(); }
}
export const sendOtp = (req, res) => deliver(req, res);
export const resendOtp = (req, res) => deliver(req, res, true);
