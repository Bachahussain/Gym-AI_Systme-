import { timingSafeEqual } from 'node:crypto';
import pool from '../db.js';
import { ensureOtpTable, hashCode, normalizeEmail } from './otpStore.js';
import { issueSession, jwtSecret } from '../services/session.js';

export async function verifyOtp(req, res) {
  const email = normalizeEmail(req.body?.email);
  const otp = req.body?.otp;
  if (!email || typeof otp !== 'string' || !/^\d{6}$/.test(otp)) return res.status(400).json({ error: 'Enter your six-digit verification code.' });
  let conn;
  try {
    jwtSecret();
    await ensureOtpTable();
    conn = await pool.getConnection();
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT *, expires_at > UTC_TIMESTAMP() AS active FROM pending_registrations WHERE email=? FOR UPDATE', [email]);
    const record = rows[0];
    if (!record || !record.active || record.attempts >= 5) {
      await conn.rollback();
      return res.status(400).json({ error: 'Code expired or too many attempts. Request a new code.' });
    }
    if (!timingSafeEqual(Buffer.from(record.otp_hash, 'hex'), Buffer.from(hashCode(email, otp), 'hex'))) {
      await conn.query('UPDATE pending_registrations SET attempts=attempts+1 WHERE email=?', [email]);
      await conn.commit();
      return res.status(400).json({ error: 'Incorrect verification code.' });
    }
    const [result] = await conn.query('INSERT INTO users (name,email,password) VALUES (?,?,?)', [record.name,email,record.password_hash]);
    await conn.query('DELETE FROM pending_registrations WHERE email=?', [email]);
    await conn.commit();
    const token = issueSession(res, {id: result.insertId, email, name: record.name});
    return res.json({ success: true, name: record.name, token });
  } catch (error) {
    if (conn) await conn.rollback().catch(() => {});
    console.error('[OTP] Verification error:', error.code || error.message);
    return res.status(['ER_DUP_ENTRY','23505'].includes(error.code) ? 409 : 503).json({ error: ['ER_DUP_ENTRY','23505'].includes(error.code) ? 'Account already exists. Please sign in.' : 'Verification is temporarily unavailable.' });
  } finally { if (conn) conn.release(); }
}
