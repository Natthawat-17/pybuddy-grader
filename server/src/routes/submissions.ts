import { Router } from 'express';
import { getDb } from '../db.js';
import { requireStudent, type AuthedRequest } from '../authMiddleware.js';
import type { SubmissionStatus } from '../types.js';

export const submissionsRouter = Router();

const VALID_STATUSES = new Set<SubmissionStatus>(['AC', 'WA', 'RE', 'TLE']);

submissionsRouter.post('/', requireStudent, async (req: AuthedRequest, res) => {
  const userId = req.auth!.userId!;
  const problemId = String(req.body?.problemId ?? '').trim();
  const code = String(req.body?.code ?? '');
  const status = String(req.body?.status ?? 'WA') as SubmissionStatus;
  const passedCount = Math.max(0, Number(req.body?.passedCount ?? 0) | 0);
  const totalCount = Math.max(1, Number(req.body?.totalCount ?? 1) | 0);
  const usedHintLevel = Math.max(0, Number(req.body?.usedHintLevel ?? 0) | 0);
  const errorMessage = req.body?.errorMessage ? String(req.body.errorMessage).slice(0, 2000) : null;
  const executionMs = Math.max(0, Number(req.body?.executionMs ?? 0) | 0);

  if (!VALID_STATUSES.has(status)) {
    res.status(400).json({ error: 'สถานะการส่งไม่ถูกต้อง' });
    return;
  }

  const problem = await getDb().get<{ id: string; points: number }>(
    'SELECT id, points FROM problems WHERE id = ?',
    [problemId]
  );

  if (!problem) {
    res.status(404).json({ error: 'ไม่พบโจทย์ข้อนี้ในระบบ' });
    return;
  }

  const safePassed = Math.min(passedCount, totalCount);
  const computedScore =
    status === 'AC'
      ? problem.points
      : Math.round((safePassed / totalCount) * problem.points);
  const now = new Date().toISOString();

  const result = await getDb().run(
    `INSERT INTO submissions
      (user_id, problem_id, code, status, passed_count, total_count, score, used_hint_level, error_message, execution_ms, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      problemId,
      code,
      status,
      safePassed,
      totalCount,
      computedScore,
      usedHintLevel,
      errorMessage,
      executionMs,
      now,
    ]
  );

  res.status(201).json({
    submission: {
      id: result.lastInsertRowid,
      userId,
      problemId,
      status,
      passedCount: safePassed,
      totalCount,
      score: computedScore,
      usedHintLevel,
      errorMessage,
      executionMs,
      createdAt: now,
    },
  });
});

submissionsRouter.get('/mine/:problemId', requireStudent, async (req: AuthedRequest, res) => {
  const userId = req.auth!.userId!;
  const problemId = String(req.params.problemId);
  const rows = await getDb().all(
    `SELECT id, problem_id, status, passed_count, total_count, score, used_hint_level, error_message, execution_ms, created_at
     FROM submissions
     WHERE user_id = ? AND problem_id = ?
     ORDER BY id DESC
     LIMIT 15`,
    [userId, problemId]
  );

  res.json({ submissions: rows });
});
