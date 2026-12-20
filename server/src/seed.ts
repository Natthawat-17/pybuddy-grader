import { getDb } from './db.js';
import { problemsPart1 } from './data/problemsPart1.js';
import { problemsPart2 } from './data/problemsPart2.js';
import { problemsCpp } from './data/problemsCpp.js';
import { problemsRaiCmu } from './data/problemsRaiCmu.js';

export const allSeedProblems = [
  ...problemsPart1,
  ...problemsPart2,
  ...problemsCpp,
  ...problemsRaiCmu,
];

export async function seedProblems(): Promise<void> {
  const sql = `
    INSERT OR IGNORE INTO problems (
      id, order_index, language, track, category, title, difficulty, mode,
      packages_json, description, starter_code, sample_files_json,
      test_cases_json, hints_json, solution_code, source_note, points
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  await getDb().execBatch(
    allSeedProblems.map((p) => {
      const lang = p.language ?? 'python';
      const track = p.track ?? (lang === 'cpp' ? 'rai-cmu-cpp' : 'eng-python');
      return {
        sql,
        args: [
          p.id,
          p.orderIndex,
          lang,
          track,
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
      };
    })
  );
}
