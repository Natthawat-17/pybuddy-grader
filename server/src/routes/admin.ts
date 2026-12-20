import { Router } from 'express';
import { getDb, getSetting, hashSecret, setSetting } from '../db.js';
import { requireAdmin } from '../authMiddleware.js';

export const adminRouter = Router();

adminRouter.use(requireAdmin);

adminRouter.get('/overview', async (_req, res) => {
  const roomCode = (await getSetting('room_code')) || 'PY101';

  const [problems, users, subs] = await Promise.all([
    getDb().all<{
      id: string;
      order_index: number;
      language?: string;
      track?: string;
      category: string;
      title: string;
      difficulty: string;
      mode: string;
      points: number;
    }>(
      `SELECT id, order_index, language, track, category, title, difficulty, mode, points
       FROM problems
       ORDER BY order_index ASC, id ASC`
    ),
    getDb().all<{
      id: number;
      username: string;
      display_name: string;
      created_at: string;
    }>('SELECT id, username, display_name, created_at FROM users ORDER BY display_name ASC'),
    getDb().all<{
      id: number;
      user_id: number;
      problem_id: string;
      status: string;
      passed_count: number;
      total_count: number;
      score: number;
      used_hint_level: number;
      created_at: string;
    }>(
      `SELECT id, user_id, problem_id, status, passed_count, total_count, score, used_hint_level, created_at
       FROM submissions
       ORDER BY id ASC`
    ),
  ]);

  const maxPossibleScore = problems.reduce((acc, p) => acc + p.points, 0);

  interface Cell {
    status: 'AC' | 'WA' | 'RE' | 'TLE';
    bestScore: number;
    attempts: number;
    latestSubmissionId: number;
    usedHintLevel: number;
    updatedAt: string;
    isSolved: boolean;
  }

  const matrix: Record<string, Cell> = {};
  const lastActiveByUser = new Map<number, string>();

  for (const s of subs) {
    const key = `${s.user_id}:${s.problem_id}`;
    const existing = matrix[key];
    const isSolvedNow = s.status === 'AC';

    if (!existing) {
      matrix[key] = {
        status: s.status as Cell['status'],
        bestScore: s.score,
        attempts: 1,
        latestSubmissionId: s.id,
        usedHintLevel: s.used_hint_level,
        updatedAt: s.created_at,
        isSolved: isSolvedNow,
      };
    } else {
      existing.attempts += 1;
      existing.bestScore = Math.max(existing.bestScore, s.score);
      existing.latestSubmissionId = s.id;
      existing.usedHintLevel = Math.max(existing.usedHintLevel, s.used_hint_level);
      existing.updatedAt = s.created_at;
      existing.isSolved = existing.isSolved || isSolvedNow;
      existing.status = existing.isSolved ? 'AC' : (s.status as Cell['status']);
    }
    lastActiveByUser.set(s.user_id, s.created_at);
  }

  const problemStats = problems.map((p) => {
    let solvedCount = 0;
    let attemptedCount = 0;
    for (const u of users) {
      const cell = matrix[`${u.id}:${p.id}`];
      if (cell) {
        attemptedCount += 1;
        if (cell.isSolved) solvedCount += 1;
      }
    }
    const lang = p.language === 'cpp' ? 'cpp' : 'python';
    return {
      id: p.id,
      orderIndex: p.order_index,
      language: lang,
      track: p.track || (lang === 'cpp' ? 'rai-cmu-cpp' : 'eng-python'),
      category: p.category,
      title: p.title,
      difficulty: p.difficulty,
      mode: p.mode,
      points: p.points,
      solvedCount,
      attemptedCount,
    };
  });

  const studentStats = users.map((u) => {
    let totalScore = 0;
    let solvedCount = 0;
    let attemptedCount = 0;
    for (const p of problems) {
      const cell = matrix[`${u.id}:${p.id}`];
      if (cell) {
        attemptedCount += 1;
        totalScore += cell.bestScore;
        if (cell.isSolved) solvedCount += 1;
      }
    }
    return {
      id: u.id,
      username: u.username,
      displayName: u.display_name,
      createdAt: u.created_at,
      totalScore,
      maxPossibleScore,
      solvedCount,
      attemptedCount,
      lastActiveAt: lastActiveByUser.get(u.id) || null,
    };
  });

  studentStats.sort(
    (a, b) =>
      b.totalScore - a.totalScore ||
      b.solvedCount - a.solvedCount ||
      a.displayName.localeCompare(b.displayName, 'th')
  );

  res.json({
    roomCode,
    maxPossibleScore,
    totalSubmissions: subs.length,
    problems: problemStats,
    students: studentStats,
    matrix,
  });
});

adminRouter.get('/user/:userId/problem/:problemId', async (req, res) => {
  const userId = Number(req.params.userId);
  const problemId = String(req.params.problemId);

  const [user, problem] = await Promise.all([
    getDb().get<{ id: number; display_name: string }>(
      'SELECT id, display_name FROM users WHERE id = ?',
      [userId]
    ),
    getDb().get<{
      id: string;
      title: string;
      category: string;
      points: number;
      solution_code: string;
    }>('SELECT id, title, category, points, solution_code FROM problems WHERE id = ?', [problemId]),
  ]);

  if (!user || !problem) {
    res.status(404).json({ error: 'ไม่พบข้อมูลผู้ใช้หรือโจทย์' });
    return;
  }

  const submissions = await getDb().all(
    `SELECT id, code, status, passed_count, total_count, score, used_hint_level, error_message, execution_ms, created_at
     FROM submissions
     WHERE user_id = ? AND problem_id = ?
     ORDER BY id DESC
     LIMIT 20`,
    [userId, problemId]
  );

  res.json({
    user: { id: user.id, displayName: user.display_name },
    problem: {
      id: problem.id,
      title: problem.title,
      category: problem.category,
      points: problem.points,
      solutionCode: problem.solution_code,
    },
    submissions,
  });
});

adminRouter.get('/export-csv', async (_req, res) => {
  const [problems, users, bestScores] = await Promise.all([
    getDb().all<{ id: string; order_index: number; title: string; points: number }>(
      'SELECT id, order_index, title, points FROM problems ORDER BY order_index ASC, id ASC'
    ),
    getDb().all<{ id: number; display_name: string }>(
      'SELECT id, display_name FROM users ORDER BY display_name ASC'
    ),
    getDb().all<{ user_id: number; problem_id: string; best_score: number }>(
      `SELECT user_id, problem_id, MAX(score) AS best_score
       FROM submissions
       GROUP BY user_id, problem_id`
    ),
  ]);

  const scoreMap = new Map<string, number>();
  for (const row of bestScores) {
    scoreMap.set(`${row.user_id}:${row.problem_id}`, row.best_score);
  }

  const csvEscape = (v: string | number) => {
    const str = String(v);
    if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  };

  const headers = [
    'ชื่อเพื่อน',
    'คะแนนรวม',
    'จำนวนข้อที่ได้เต็ม',
    ...problems.map((p) => `${p.order_index}. ${p.title} (${p.points})`),
  ];

  const lines = [headers.map(csvEscape).join(',')];

  for (const u of users) {
    let total = 0;
    let solved = 0;
    const cells = problems.map((p) => {
      const sc = scoreMap.get(`${u.id}:${p.id}`) ?? 0;
      total += sc;
      if (sc >= p.points) solved += 1;
      return sc;
    });
    lines.push([u.display_name, total, solved, ...cells].map(csvEscape).join(','));
  }

  const bom = '\uFEFF';
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="pybuddy-scores.csv"');
  res.send(bom + lines.join('\r\n'));
});

adminRouter.put('/settings', async (req, res) => {
  const newRoomCode = req.body?.roomCode ? String(req.body.roomCode).trim().toUpperCase() : null;
  const newAdminPassword = req.body?.adminPassword ? String(req.body.adminPassword) : null;

  if (newRoomCode) {
    if (newRoomCode.length < 2 || newRoomCode.length > 20) {
      res.status(400).json({ error: 'รหัสห้องต้องยาว 2–20 ตัวอักษร' });
      return;
    }
    await setSetting('room_code', newRoomCode);
  }

  if (newAdminPassword) {
    if (newAdminPassword.length < 4) {
      res.status(400).json({ error: 'รหัสผ่าน Admin ต้องยาวอย่างน้อย 4 ตัวอักษร' });
      return;
    }
    await setSetting('admin_password_hash', hashSecret(newAdminPassword, 'pybuddy-admin'));
  }

  res.json({
    ok: true,
    roomCode: await getSetting('room_code'),
  });
});

adminRouter.delete('/users/:userId', async (req, res) => {
  const userId = Number(req.params.userId);
  await getDb().run('DELETE FROM users WHERE id = ?', [userId]);
  res.json({ ok: true });
});

adminRouter.get('/problems', async (_req, res) => {
  const rows = await getDb().all<{
    id: string;
    order_index: number;
    language?: string;
    track?: string;
    category: string;
    title: string;
    difficulty: 'easy' | 'medium';
    mode: 'io' | 'function' | 'file' | 'data';
    packages_json: string;
    description: string;
    starter_code: string;
    sample_files_json: string;
    test_cases_json: string;
    hints_json: string;
    solution_code: string;
    source_note: string;
    points: number;
  }>('SELECT * FROM problems ORDER BY order_index ASC, id ASC');

  const problems = rows.map((row) => {
    const lang = row.language === 'cpp' ? 'cpp' : 'python';
    return {
      id: row.id,
      orderIndex: row.order_index,
      language: lang,
      track: row.track || (lang === 'cpp' ? 'rai-cmu-cpp' : 'eng-python'),
      category: row.category,
      title: row.title,
      difficulty: row.difficulty,
      mode: row.mode,
      packages: JSON.parse(row.packages_json || '[]'),
      description: row.description,
      starterCode: row.starter_code,
      sampleFiles: JSON.parse(row.sample_files_json || '{}'),
      testCases: JSON.parse(row.test_cases_json || '[]'),
      hints: JSON.parse(row.hints_json || '[]'),
      solutionCode: row.solution_code,
      sourceNote: row.source_note,
      points: row.points,
    };
  });

  res.json({ problems });
});

adminRouter.post('/problems', async (req, res) => {
  const p = req.body;
  const title = String(p?.title ?? '').trim();
  const category = String(p?.category ?? '').trim();
  const description = String(p?.description ?? '').trim();

  if (!title || !category || !description) {
    res.status(400).json({ error: 'กรุณากรอก ชื่อโจทย์, หมวดหมู่ และคำอธิบายโจทย์ให้ครบ' });
    return;
  }

  const rawId = String(p?.id ?? '').trim();
  const safeId =
    rawId.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') ||
    `custom-${Date.now()}`;

  const testCases = Array.isArray(p.testCases) ? p.testCases : [];
  if (testCases.length === 0) {
    res.status(400).json({ error: 'กรุณาเพิ่ม Test Case อย่างน้อย 1 เคส' });
    return;
  }

  const language = p.language === 'cpp' ? 'cpp' : 'python';
  const track =
    String(p.track ?? '').trim() || (language === 'cpp' ? 'rai-cmu-cpp' : 'eng-python');

  await getDb().run(
    `INSERT INTO problems
      (id, order_index, language, track, category, title, difficulty, mode, packages_json, description, starter_code, sample_files_json, test_cases_json, hints_json, solution_code, source_note, points)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
      order_index = excluded.order_index,
      language = excluded.language,
      track = excluded.track,
      category = excluded.category,
      title = excluded.title,
      difficulty = excluded.difficulty,
      mode = excluded.mode,
      packages_json = excluded.packages_json,
      description = excluded.description,
      starter_code = excluded.starter_code,
      sample_files_json = excluded.sample_files_json,
      test_cases_json = excluded.test_cases_json,
      hints_json = excluded.hints_json,
      solution_code = excluded.solution_code,
      source_note = excluded.source_note,
      points = excluded.points`,
    [
      safeId,
      Number(p.orderIndex ?? 99),
      language,
      track,
      category,
      title,
      p.difficulty === 'medium' ? 'medium' : 'easy',
      ['io', 'function', 'file', 'data'].includes(p.mode) ? p.mode : 'io',
      JSON.stringify(Array.isArray(p.packages) ? p.packages : []),
      description,
      String(p.starterCode ?? ''),
      JSON.stringify(p.sampleFiles ?? {}),
      JSON.stringify(testCases),
      JSON.stringify(Array.isArray(p.hints) ? p.hints.filter((h: unknown) => String(h).trim() !== '') : []),
      String(p.solutionCode ?? ''),
      String(p.sourceNote ?? 'เพิ่มโดย Admin'),
      Math.max(1, Number(p.points ?? 10)),
    ]
  );

  res.status(201).json({ ok: true, id: safeId });
});

adminRouter.delete('/problems/:id', async (req, res) => {
  const problemId = String(req.params.id);
  await getDb().run('DELETE FROM problems WHERE id = ?', [problemId]);
  res.json({ ok: true });
});
