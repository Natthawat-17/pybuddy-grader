import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase, getSetting } from './db.js';
import { seedProblems } from './seed.js';
import { authRouter } from './routes/auth.js';
import { problemsRouter } from './routes/problems.js';
import { submissionsRouter } from './routes/submissions.js';
import { adminRouter } from './routes/admin.js';
import { cppRunnerRouter, isGppAvailable } from './routes/cppRunner.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function bootstrap() {
  const db = await initDatabase();
  await seedProblems();

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '2mb' }));

  const cppReady = isGppAvailable();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, dbMode: db.mode, cppReady, time: new Date().toISOString() });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/problems', problemsRouter);
  app.use('/api/submissions', submissionsRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/run', cppRunnerRouter);

  // Serve built React frontend when present (single-server production mode)
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('/{*splat}', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled API error:', err);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์ กรุณาลองใหม่อีกครั้ง' });
  });

  const PORT = Number(process.env.PORT || 3001);
  const roomCode = await getSetting('room_code');
  app.listen(PORT, () => {
    console.log(`🚀 PyBuddy Grader API listening on http://localhost:${PORT} (DB: ${db.mode})`);
    console.log(`🔑 Room Code: ${roomCode} | Admin Panel: /admin`);
  });
}

bootstrap().catch((err) => {
  console.error('❌ Failed to start PyBuddy Grader server:', err);
  process.exit(1);
});
