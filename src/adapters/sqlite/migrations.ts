import type { SqlDriver } from './driver';

export const MIGRATIONS: string[] = [
  `
  CREATE TABLE categories (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    habit TEXT CHECK (habit IN ('project', 'exercise', 'reading')),
    rule_kind TEXT NOT NULL CHECK (rule_kind IN ('ratio', 'fixed')),
    earn_min INTEGER NOT NULL CHECK (earn_min >= 0),
    per_min INTEGER CHECK (per_min > 0),
    min_duration_min INTEGER NOT NULL DEFAULT 0 CHECK (min_duration_min >= 0),
    sort INTEGER NOT NULL,
    archived INTEGER NOT NULL DEFAULT 0,
    CHECK (rule_kind = 'fixed' OR per_min IS NOT NULL)
  );
  CREATE TABLE sessions (
    id INTEGER PRIMARY KEY,
    category_id INTEGER NOT NULL REFERENCES categories (id),
    day_key TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    paused_at INTEGER,
    paused_ms INTEGER NOT NULL DEFAULT 0,
    ended_at INTEGER,
    earned_min INTEGER
  );
  CREATE INDEX sessions_day ON sessions (day_key);
  CREATE UNIQUE INDEX sessions_one_open ON sessions ((1)) WHERE ended_at IS NULL;
  CREATE TABLE free_time (
    id INTEGER PRIMARY KEY,
    day_key TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    ended_at INTEGER
  );
  CREATE INDEX free_time_day ON free_time (day_key);
  CREATE UNIQUE INDEX free_time_one_open ON free_time ((1)) WHERE ended_at IS NULL;
  CREATE TABLE activities (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL CHECK (length(trim(title)) > 0),
    category_id INTEGER REFERENCES categories (id),
    sort INTEGER NOT NULL
  );
  CREATE TABLE check_ins (
    day_key TEXT PRIMARY KEY,
    read INTEGER,
    slept_on_time INTEGER,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  INSERT INTO categories (name, habit, rule_kind, earn_min, per_min, min_duration_min, sort) VALUES
    ('Deep work', NULL, 'ratio', 1, 2, 25, 0),
    ('Proyecto', 'project', 'ratio', 1, 2, 20, 1),
    ('Ejercicio', 'exercise', 'fixed', 20, NULL, 20, 2),
    ('Lectura', 'reading', 'fixed', 10, NULL, 10, 3);
  `,
  `
  INSERT INTO activities (title, category_id, sort) VALUES
    ('Salir a caminar', (SELECT id FROM categories WHERE habit = 'exercise' ORDER BY sort LIMIT 1), 0),
    ('Avanzar el proyecto 25 min', (SELECT id FROM categories WHERE habit = 'project' ORDER BY sort LIMIT 1), 1),
    ('Leer un capítulo', (SELECT id FROM categories WHERE habit = 'reading' ORDER BY sort LIMIT 1), 2);
  `,
];

export async function migrate(db: SqlDriver, migrations = MIGRATIONS): Promise<number> {
  await db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.get<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  for (let version = current; version < migrations.length; version++) {
    await db.transaction(async () => {
      await db.exec(migrations[version]);
      await db.exec(`PRAGMA user_version = ${version + 1}`);
    });
  }
  return migrations.length;
}
