import { DatabaseSync } from 'node:sqlite';

import type { SqlDriver } from '@/adapters/sqlite/driver';

export function openNodeDriver(): SqlDriver {
  const db = new DatabaseSync(':memory:');
  return {
    exec: async (sql) => db.exec(sql),
    run: async (sql, params = []) => {
      const r = db.prepare(sql).run(...params);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    all: async <T,>(sql: string, params: (string | number | null)[] = []) => db.prepare(sql).all(...params).map((r) => ({ ...r }) as T),
    get: async <T,>(sql: string, params: (string | number | null)[] = []) => {
      const r = db.prepare(sql).get(...params);
      return r ? ({ ...r } as T) : null;
    },
    transaction: async (task) => {
      db.exec('BEGIN');
      try {
        await task();
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  };
}
