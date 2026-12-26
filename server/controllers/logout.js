import { cookieOptions } from '../services/session.js';
export default function logout(req, res) {
  res.clearCookie('token', cookieOptions());
  return res.json({ success: true });
}
