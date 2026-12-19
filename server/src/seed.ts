import { getDb } from './db.js';
import { problemsPart1 } from './data/problemsPart1.js';
import { problemsPart2 } from './data/problemsPart2.js';

export const allSeedProblems = [...problemsPart1, ...problemsPart2];

export async function seedProblems(): Promise<void> {
  const sql = `
    INSERT INTO problems (
      id, order_index, category, title, difficulty, mode,
      packages_json, description, starter_code, sample_files_json,
      test_cases_json, hints_json, solution_code, source_note, points
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      order_index = excluded.order_index,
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
      points = excluded.points
  `;

  await getDb().execBatch(
    allSeedProblems.map((p) => ({
      sql,
      args: [
        p.id,
        p.orderIndex,
        p.category,
        p.title,
        p.difficulty,
        p.mode,
        JSON.stringify(p.packages),
        p.description,
        p.starterCode,
        JSON.stringify(p.sampleFiles),
        JSON.stringify(p.testCases),
        JSON.stringify(p.hints),
        p.solutionCode,
        p.sourceNote,
        p.points,
      ],
    }))
  );
}
