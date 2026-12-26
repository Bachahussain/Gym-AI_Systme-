import 'dotenv/config';
import jwt from 'jsonwebtoken';

let databaseSecret;
export function setDatabaseSessionSecret(secret) {
  if (typeof secret !== 'string' || secret.length < 32) throw new Error('Database authentication secret unavailable');
  databaseSecret = secret;
}
export function jwtSecret() {
  const secret = process.env.JWT_SECRET || databaseSecret;
  if (!secret || secret.length < 32 || /^your_/i.test(secret)) throw new Error('JWT_SECRET must be configured with at least 32 characters');
  return secret;
}
export const cookieOptions = () => ({
  httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/'
});
export function issueSession(res, user) {
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, jwtSecret(), { expiresIn: '1h' });
  res.cookie('token', token, { ...cookieOptions(), maxAge: 3600000 });
  return token;
}
