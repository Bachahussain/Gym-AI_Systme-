import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import planRoutes from './routes/planRoutes.js';
import exerciseRoutes from './routes/exerciseRoutes.js';
import authMiddleware from './middleware/authMiddleware.js';
import pool, { databaseConfigured, ensureDatabase } from './db.js';
import { jwtSecret } from './services/session.js';
import { emailConfigured } from './services/mailer.js';

export function createApp({initializeDatabase=false}={}) {
  const app = express();
  const allowed = new Set((process.env.FRONTEND_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean));
  app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowed.has(origin) || (process.env.NODE_ENV !== 'production' && /^http:\/\/localhost:\d+$/.test(origin))), credentials: true }));
  app.use(express.json({limit:'100kb'}));
  app.use(express.urlencoded({extended:true, limit:'100kb'}));
  app.use(cookieParser());
  app.get('/api/health', (req,res) => res.json({status:'ok'}));
  // Readiness is separate from liveness. Do not expose connection details or credentials.
  app.get('/api/ready', async (req,res) => {
    const checks = { database:'unavailable', authentication:'unconfigured', email:'unconfigured' };
    if (emailConfigured()) checks.email = 'configured';
    if (databaseConfigured()) {
      try {
        await ensureDatabase();
        await pool.query('SELECT 1');
        checks.database = 'connected';
      } catch(error) { console.error('[Readiness] Database:',error.code || 'connection failure'); }
    }
    try { jwtSecret(); checks.authentication = 'configured'; } catch {}
    const ready = checks.database === 'connected' && checks.authentication === 'configured' && checks.email === 'configured';
    return res.status(ready ? 200 : 503).json({status:ready?'ready':'not-ready',checks});
  });
  if (initializeDatabase) app.use(['/api/auth','/api/user','/api/exercise','/api'], async (req,res,next) => {
    try { await ensureDatabase(); next(); }
    catch(error) {
      console.error('[Database initialization]',error.code || 'unavailable');
      res.status(503).json({error:'The database is temporarily unavailable. Please try again later.'});
    }
  });
  app.use(['/api/auth','/auth'], authRoutes);
  app.use(['/api/user','/user'], authMiddleware, userRoutes);
  app.use('/api/exercise', exerciseRoutes);
  app.use('/api', planRoutes);
  app.get('/check-auth', authMiddleware, (req,res) => res.json({loggedIn:true}));
  app.use(['/api','/auth','/user'], (req,res) => res.status(404).json({error:'API route not found'}));
  return app;
}
