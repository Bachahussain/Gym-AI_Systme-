import 'dotenv/config';
import nodemailer from 'nodemailer';

export function emailConfigured() {
  if (process.env.RESEND_API_KEY) return Boolean(process.env.OTP_FROM_EMAIL);
  return Boolean((process.env.SMTP_USER || process.env.GMAIL_USER) && (process.env.SMTP_PASSWORD || process.env.GMAIL_APP_PASSWORD));
}
export async function sendVerificationEmail(email, otp) {
  const subject = 'GymAI — verify your email';
  const text = `Your GymAI verification code is ${otp}. It expires in 10 minutes. If you did not request this, ignore this email.`;
  if (process.env.RESEND_API_KEY) {
    if (!process.env.OTP_FROM_EMAIL) throw new Error('OTP_FROM_EMAIL is required for Resend');
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.OTP_FROM_EMAIL, to: [email], subject, text }),
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error(`Email provider returned HTTP ${response.status}`);
    return;
  }
  const user = process.env.SMTP_USER || process.env.GMAIL_USER;
  const pass = process.env.SMTP_PASSWORD || process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
  if (!user || !pass) throw new Error('Email credentials are not configured');
  const port = Number(process.env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com', port, secure: port === 465,
    requireTLS: port !== 465, auth: { user, pass },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000
  });
  const result = await transporter.sendMail({ from: process.env.OTP_FROM_EMAIL || user, to: email, subject, text });
  if (!result.accepted?.length) throw new Error('Email rejected by SMTP server');
}
