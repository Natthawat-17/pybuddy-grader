import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient, type Client, type InValue } from '@libsql/client/web';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type SqlParam = string | number | null | Uint8Array;

export interface AsyncDb {
  mode: 'turso' | 'sqlite';
  get<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): Promise<T | undefined>;
  all<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): Promise<T[]>;
  run(sql: string, params?: SqlParam[]): Promise<{ lastInsertRowid: number; changes: number }>;
  execBatch(statements: Array<{ sql: string; args?: SqlParam[] }>): Promise<void>;
}

let activeDb: AsyncDb | null = null;

function rowToPlain<T>(row: Record<string, unknown>): T {
  const obj: Record<string, unknown> = {};
  for (const key of Object.keys(row)) {
    const val = row[key];
    obj[key] = typeof val === 'bigint' ? Number(val) : val;
  }
  return obj as T;
}

function createTursoAdapter(client: Client): AsyncDb {
  return {
    mode: 'turso',
    async get<T>(sql: string, params: SqlParam[] = []): Promise<T | undefined> {
      const res = await client.execute({ sql, args: params as InValue[] });
      if (!res.rows.length) return undefined;
      return rowToPlain<T>(res.rows[0] as unknown as Record<string, unknown>);
    },
    async all<T>(sql: string, params: SqlParam[] = []): Promise<T[]> {
      const res = await client.execute({ sql, args: params as InValue[] });
      return res.rows.map((r) => rowToPlain<T>(r as unknown as Record<string, unknown>));
    },
    async run(sql: string, params: SqlParam[] = []) {
      const res = await client.execute({ sql, args: params as InValue[] });
      return {
        lastInsertRowid: Number(res.lastInsertRowid ?? 0),
        changes: res.rowsAffected,
      };
    },
    async execBatch(statements) {
      await client.batch(
        statements.map((s) => ({
          sql: s.sql,
          args: (s.args ?? []) as InValue[],
        })),
        'write'
      );
    },
  };
}

async function createLocalSqliteAdapter(): Promise<AsyncDb> {
  const { DatabaseSync } = await import('node:sqlite');
  const dataDir = path.resolve(__dirname, '../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = process.env.DB_PATH || path.join(dataDir, 'grader.db');
  const sqlite = new DatabaseSync(dbPath);
  sqlite.exec('PRAGMA foreign_keys = ON;');
  sqlite.exec('PRAGMA journal_mode = WAL;');

  return {
    mode: 'sqlite',
    async get<T>(sql: string, params: SqlParam[] = []): Promise<T | undefined> {
      const row = sqlite.prepare(sql).get(...params) as Record<string, unknown> | undefined;
      return row ? rowToPlain<T>(row) : undefined;
    },
    async all<T>(sql: string, params: SqlParam[] = []): Promise<T[]> {
      const rows = sqlite.prepare(sql).all(...params) as Record<string, unknown>[];
      return rows.map((r) => rowToPlain<T>(r));
    },
    async run(sql: string, params: SqlParam[] = []) {
      const res = sqlite.prepare(sql).run(...params);
      return {
        lastInsertRowid: Number(res.lastInsertRowid ?? 0),
        changes: Number(res.changes ?? 0),
      };
    },
    async execBatch(statements) {
      sqlite.exec('BEGIN');
      try {
        for (const st of statements) {
          sqlite.prepare(st.sql).run(...(st.args ?? []));
        }
        sqlite.exec('COMMIT');
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
  };
}

export function getDb(): AsyncDb {
  if (!activeDb) {
    throw new Error('Database has not been initialized. Call initDatabase() first.');
  }
  return activeDb;
}

export function hashSecret(secret: string, salt = 'pybuddy-static-v1'): string {
  return crypto.scryptSync(secret, salt, 32).toString('hex');
}

export function verifySecret(secret: string, hash: string, salt = 'pybuddy-static-v1'): boolean {
  const computed = Buffer.from(hashSecret(secret, salt), 'hex');
  const stored = Buffer.from(hash, 'hex');
  if (computed.length !== stored.length) return false;
  return crypto.timingSafeEqual(computed, stored);
}

export async function initDatabase(): Promise<AsyncDb> {
  const tursoUrl = process.env.TURSO_DATABASE_URL?.trim();
  const tursoToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if (tursoUrl) {
    const client = createClient({
      url: tursoUrl,
      authToken: tursoToken || undefined,
    });
    activeDb = createTursoAdapter(client);
  } else {
    activeDb = await createLocalSqliteAdapter();
  }

  const db = activeDb;
  await db.execBatch([
    {
      sql: `CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )`,
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        display_name TEXT NOT NULL,
        pin_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
      )`,
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS problems (
        id TEXT PRIMARY KEY,
        order_index INTEGER NOT NULL,
        language TEXT NOT NULL DEFAULT 'python',
        track TEXT NOT NULL DEFAULT 'eng-python',
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        difficulty TEXT NOT NULL,
        mode TEXT NOT NULL,
        packages_json TEXT NOT NULL DEFAULT '[]',
        description TEXT NOT NULL,
        starter_code TEXT NOT NULL DEFAULT '',
        sample_files_json TEXT NOT NULL DEFAULT '{}',
        test_cases_json TEXT NOT NULL DEFAULT '[]',
        hints_json TEXT NOT NULL DEFAULT '[]',
        solution_code TEXT NOT NULL DEFAULT '',
        source_note TEXT NOT NULL DEFAULT '',
        points INTEGER NOT NULL DEFAULT 10
      )`,
    },
    {
      sql: `CREATE TABLE IF NOT EXISTS submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        problem_id TEXT NOT NULL,
        code TEXT NOT NULL,
        status TEXT NOT NULL,
        passed_count INTEGER NOT NULL,
        total_count INTEGER NOT NULL,
        score INTEGER NOT NULL,
        used_hint_level INTEGER NOT NULL DEFAULT 0,
        error_message TEXT,
        execution_ms INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
      )`,
    },
    {
      sql: `CREATE INDEX IF NOT EXISTS idx_submissions_user_problem
        ON submissions(user_id, problem_id, created_at DESC)`,
    },
  ]);

  // Safe schema migrations for existing Turso/SQLite databases
  try {
    await db.run("ALTER TABLE problems ADD COLUMN language TEXT NOT NULL DEFAULT 'python'");
  } catch {
    // Column already exists
  }
  try {
    await db.run("ALTER TABLE problems ADD COLUMN track TEXT NOT NULL DEFAULT 'eng-python'");
  } catch {
    // Column already exists
  }
  await db.run(
    "UPDATE problems SET track = 'rai-cmu-cpp' WHERE language = 'cpp' AND (track IS NULL OR track = '' OR track = 'eng-python')"
  );

  const defaultRoomCode = (process.env.ROOM_CODE || 'PY101').trim().toUpperCase();
  const defaultAdminPassword = process.env.ADMIN_PASSWORD || 'admin1234';

  await db.execBatch([
    {
      sql: 'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
      args: ['room_code', defaultRoomCode],
    },
    {
      sql: 'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
      args: ['admin_password_hash', hashSecret(defaultAdminPassword, 'pybuddy-admin')],
    },
  ]);

  return db;
}

export async function getSetting(key: string): Promise<string | null> {
  const row = await getDb().get<{ value: string }>('SELECT value FROM settings WHERE key = ?', [
    key,
  ]);
  return row ? row.value : null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await getDb().run(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, value]
  );
}
