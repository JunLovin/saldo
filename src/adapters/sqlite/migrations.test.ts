import { openNodeDriver } from '../../../test/nodeDriver';

import { MIGRATIONS, migrate } from './migrations';

describe('migrations', () => {
  it('creates the schema with default categories and is idempotent', async () => {
    const db = openNodeDriver();
    expect(await migrate(db)).toBe(MIGRATIONS.length);
    await migrate(db);
    expect(await db.get('PRAGMA user_version')).toEqual({ user_version: MIGRATIONS.length });
    expect(await db.all('SELECT name FROM categories ORDER BY sort')).toEqual([
      { name: 'Deep work' },
      { name: 'Proyecto' },
      { name: 'Ejercicio' },
      { name: 'Lectura' },
    ]);
  });

  it('applies only pending migrations', async () => {
    const db = openNodeDriver();
    await migrate(db, MIGRATIONS);
    await migrate(db, [...MIGRATIONS, 'CREATE TABLE extra (id INTEGER PRIMARY KEY);']);
    expect(await db.get("SELECT name FROM sqlite_master WHERE name = 'extra'")).toEqual({ name: 'extra' });
  });

  it('rolls back a failing migration without bumping the version', async () => {
    const db = openNodeDriver();
    await migrate(db);
    await expect(migrate(db, [...MIGRATIONS, 'CREATE TABLE broken (id INTEGER); SELECT * FROM missing;'])).rejects.toThrow();
    expect(await db.get('PRAGMA user_version')).toEqual({ user_version: MIGRATIONS.length });
    expect(await db.get("SELECT name FROM sqlite_master WHERE name = 'broken'")).toBeNull();
  });

  it('enforces a single open session at the database level', async () => {
    const db = openNodeDriver();
    await migrate(db);
    const insert = "INSERT INTO sessions (category_id, day_key, started_at) VALUES (1, '2026-10-20', 0)";
    await db.run(insert);
    await expect(db.run(insert)).rejects.toThrow();
  });
});
