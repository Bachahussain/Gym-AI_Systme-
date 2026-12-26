import { createHmac, randomInt } from 'node:crypto';
import pool, { isPostgres } from '../db.js';
import { jwtSecret } from '../services/session.js';

export const normalizeEmail = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
export const createCode = () => String(randomInt(100000, 1000000));
export const hashCode = (email, otp) => createHmac('sha256', jwtSecret()).update(email + ':' + otp).digest('hex');
export async function ensureOtpTable() {
  if (isPostgres) return;
  await pool.query(`CREATE TABLE IF NOT EXISTS pending_registrations (
    email VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    otp_hash CHAR(64) NOT NULL,
    expires_at DATETIME NOT NULL,
    sent_at DATETIME NOT NULL,
    attempts INT NOT NULL DEFAULT 0
  )`);
}
