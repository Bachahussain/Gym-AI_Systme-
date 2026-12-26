import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { createApp } from './app.js';
import { initDB } from './db.js';
async function startServer() {
  await initDB();
  const app = createApp();
  if (process.env.NODE_ENV !== 'production') {
    const {createServer} = await import('vite');
    const vite = await createServer({server:{middlewareMode:true},appType:'spa'});
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(),'dist');
    app.use(express.static(distPath));
    app.get('*', (req,res) => res.sendFile(path.join(distPath,'index.html')));
  }
  app.listen(Number(process.env.PORT || 3000), '0.0.0.0');
}
startServer().catch(error => { console.error('Startup failed:', error.message); process.exitCode=1; });
