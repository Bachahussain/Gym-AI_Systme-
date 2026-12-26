import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import planRoutes from './routes/planRoutes.js';
import exerciseRoutes from './routes/exerciseRoutes.js';
import authMiddleware from './middleware/authMiddleware.js';

export function createApp() {
  const app = express();
  const allowed = new Set((process.env.FRONTEND_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean));
  app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowed.has(origin) || (process.env.NODE_ENV !== 'production' && /^http:\/\/localhost:\d+$/.test(origin))), credentials: true }));
  app.use(express.json({limit:'100kb'}));
  app.use(express.urlencoded({extended:true, limit:'100kb'}));
  app.use(cookieParser());
  app.get('/api/health', (req,res) => res.json({status:'ok'}));
  app.use(['/api/auth','/auth'], authRoutes);
  app.use(['/api/user','/user'], authMiddleware, userRoutes);
  app.use('/api/exercise', exerciseRoutes);
  app.use('/api', planRoutes);
  app.get('/check-auth', authMiddleware, (req,res) => res.json({loggedIn:true}));
  app.use(['/api','/auth','/user'], (req,res) => res.status(404).json({error:'API route not found'}));
  return app;
}
