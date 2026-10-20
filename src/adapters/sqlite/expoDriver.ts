import { openDatabaseAsync } from 'expo-sqlite';

import type { SqlDriver } from './driver';

export async function openExpoDriver(name: string): Promise<SqlDriver> {
  const db = await openDatabaseAsync(name);
  return {
    exec: (sql) => db.execAsync(sql),
    run: (sql, params = []) => db.runAsync(sql, params),
    all: (sql, params = []) => db.getAllAsync(sql, params),
    get: (sql, params = []) => db.getFirstAsync(sql, params),
    transaction: (task) => db.withTransactionAsync(task),
  };
}
