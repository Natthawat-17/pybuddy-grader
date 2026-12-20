import { Router } from 'express';
import { getDb } from '../db.js';
import { optionalAuth, type AuthedRequest } from '../authMiddleware.js';
import type { Problem, TestCase } from '../types.js';

export const problemsRouter = Router();

interface ProblemRow {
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
}

export function rowToProblem(row: ProblemRow): Problem {
  const language = row.language === 'cpp' ? 'cpp' : 'python';
  return {
    id: row.id,
    orderIndex: row.order_index,
    language,
    track: row.track || (language === 'cpp' ? 'rai-cmu-cpp' : 'eng-python'),
    category: row.category,
    title: row.title,
    difficulty: row.difficulty,
    mode: row.mode,
    packages: JSON.parse(row.packages_json || '[]') as string[],
    description: row.description,
    starterCode: row.starter_code,
    sampleFiles: JSON.parse(row.sample_files_json || '{}') as Record<string, string>,
    testCases: JSON.parse(row.test_cases_json || '[]') as TestCase[],
    hints: JSON.parse(row.hints_json || '[]') as string[],
    solutionCode: row.solution_code,
    sourceNote: row.source_note,
    points: row.points,
  };
}

problemsRouter.get('/', optionalAuth, async (req: AuthedRequest, res) => {
  const rows = await getDb().all<ProblemRow>(
    'SELECT * FROM problems ORDER BY order_index ASC, id ASC'
  );

  const progressMap = new Map<
    string,
    { status: string; bestScore: number; attempts: number }
  >();

  if (req.auth?.role === 'student' && req.auth.userId) {
    const subRows = await getDb().all<{
      problem_id: string;
      best_score: number;
      attempts: number;
      is_solved: number;
    }>(
      `SELECT problem_id,
              MAX(score) AS best_score,
              COUNT(*) AS attempts,
              MAX(CASE WHEN status = 'AC' THEN 1 ELSE 0 END) AS is_solved
       FROM submissions
       WHERE user_id = ?
       GROUP BY problem_id`,
      [req.auth.userId]
    );

    for (const r of subRows) {
      progressMap.set(r.problem_id, {
        status: r.is_solved ? 'AC' : 'ATTEMPTED',
        bestScore: r.best_score,
        attempts: r.attempts,
      });
    }
  }

  const list = rows.map((row) => {
    const p = rowToProblem(row);
    const prog = progressMap.get(p.id);
    return {
      id: p.id,
      orderIndex: p.orderIndex,
      language: p.language ?? 'python',
      track: p.track ?? (p.language === 'cpp' ? 'rai-cmu-cpp' : 'eng-python'),
      category: p.category,
      title: p.title,
      difficulty: p.difficulty,
      mode: p.mode,
      packages: p.packages,
      points: p.points,
      sourceNote: p.sourceNote,
      description: p.description,
      sampleFiles: p.sampleFiles,
      testCaseCount: p.testCases.length,
      sampleTestCases: p.testCases.filter((tc) => !tc.hidden).slice(0, 2),
      progress: prog || { status: 'NOT_STARTED', bestScore: 0, attempts: 0 },
    };
  });

  res.json({ problems: list });
});

problemsRouter.get('/:id', optionalAuth, async (req: AuthedRequest, res) => {
  const problemId = String(req.params.id);
  const row = await getDb().get<ProblemRow>('SELECT * FROM problems WHERE id = ?', [problemId]);

  if (!row) {
    res.status(404).json({ error: 'ไม่พบโจทย์ข้อนี้' });
    return;
  }

  const problem = rowToProblem(row);
  let latestCode: string | null = null;
  let bestScore = 0;
  let isSolved = false;

  if (req.auth?.role === 'student' && req.auth.userId) {
    const latest = await getDb().get<{ code: string }>(
      `SELECT code FROM submissions
       WHERE user_id = ? AND problem_id = ?
       ORDER BY id DESC LIMIT 1`,
      [req.auth.userId, problem.id]
    );
    if (latest) latestCode = latest.code;

    const stats = await getDb().get<{ best_score: number | null; is_solved: number | null }>(
      `SELECT MAX(score) AS best_score,
              MAX(CASE WHEN status = 'AC' THEN 1 ELSE 0 END) AS is_solved
       FROM submissions
       WHERE user_id = ? AND problem_id = ?`,
      [req.auth.userId, problem.id]
    );

    if (stats) {
      bestScore = stats.best_score ?? 0;
      isSolved = Boolean(stats.is_solved);
    }
  }

  res.json({
    problem,
    studentState: {
      latestCode,
      bestScore,
      isSolved,
    },
  });
});
