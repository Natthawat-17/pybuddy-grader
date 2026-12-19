import { Router } from 'express';
import { getDb, getSetting, hashSecret, verifySecret } from '../db.js';
import { requireAuth, signToken, type AuthedRequest } from '../authMiddleware.js';

export const authRouter = Router();

authRouter.post('/join', async (req, res) => {
  const displayName = String(req.body?.displayName ?? '').trim();
  const pin = String(req.body?.pin ?? '').trim();
  const roomCode = String(req.body?.roomCode ?? '').trim().toUpperCase();

  if (!displayName || displayName.length < 1 || displayName.length > 40) {
    res.status(400).json({ error: 'กรุณากรอกชื่อ (ความยาว 1–40 ตัวอักษร)' });
    return;
  }
  if (!/^\d{4}$/.test(pin)) {
    res.status(400).json({ error: 'กรุณากรอกรหัส PIN เป็นตัวเลข 4 หลัก (เช่น 1234)' });
    return;
  }

  const expectedRoomCode = ((await getSetting('room_code')) || 'PY101').trim().toUpperCase();
  if (roomCode !== expectedRoomCode) {
    res.status(403).json({
      error: 'รหัสห้องเรียน (Room Code) ไม่ถูกต้อง ลองถามเพื่อนที่เป็นคนสร้างเว็บดูนะ',
    });
    return;
  }

  const username = displayName.toLowerCase();
  const existing = await getDb().get<{
    id: number;
    username: string;
    display_name: string;
    pin_hash: string;
    created_at: string;
  }>('SELECT id, username, display_name, pin_hash, created_at FROM users WHERE username = ?', [
    username,
  ]);

  if (existing) {
    if (!verifySecret(pin, existing.pin_hash, `user-${username}`)) {
      res.status(401).json({ error: 'ชื่อนี้มีผู้ใช้แล้ว แต่รหัส PIN 4 หลักไม่ถูกต้อง' });
      return;
    }

    const token = signToken({
      role: 'student',
      userId: existing.id,
      username: existing.username,
      displayName: existing.display_name,
    });

    res.json({
      token,
      isNew: false,
      user: {
        id: existing.id,
        username: existing.username,
        displayName: existing.display_name,
        createdAt: existing.created_at,
      },
    });
    return;
  }

  const now = new Date().toISOString();
  const pinHash = hashSecret(pin, `user-${username}`);
  const result = await getDb().run(
    'INSERT INTO users (username, display_name, pin_hash, created_at) VALUES (?, ?, ?, ?)',
    [username, displayName, pinHash, now]
  );

  const newId = result.lastInsertRowid;
  const token = signToken({
    role: 'student',
    userId: newId,
    username,
    displayName,
  });

  res.status(201).json({
    token,
    isNew: true,
    user: {
      id: newId,
      username,
      displayName,
      createdAt: now,
    },
  });
});

authRouter.post('/admin-login', async (req, res) => {
  const password = String(req.body?.password ?? '');
  const storedHash = await getSetting('admin_password_hash');

  if (!storedHash || !verifySecret(password, storedHash, 'pybuddy-admin')) {
    res.status(401).json({ error: 'รหัสผ่าน Admin ไม่ถูกต้อง' });
    return;
  }

  const token = signToken({ role: 'admin', displayName: 'Admin' }, 60 * 60 * 24 * 7);
  res.json({ token, role: 'admin' });
});

authRouter.get('/me', requireAuth, (req: AuthedRequest, res) => {
  res.json({ auth: req.auth });
});
