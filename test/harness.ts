import { migrate } from '@/adapters/sqlite/migrations';
import { sqliteRepositories } from '@/adapters/sqlite/repositories';
import type { Deps } from '@/application/ports';

import { openNodeDriver } from './nodeDriver';

export const MIN = 60_000;

export async function setup(start = new Date(2026, 9, 20, 18, 0).getTime()) {
  let now = start;
  const db = openNodeDriver();
  await migrate(db);
  const clock = { now: () => now };
  const deps: Deps = { repos: sqliteRepositories(db, clock.now), clock };
  return {
    db,
    deps,
    advance: (ms: number) => {
      now += ms;
    },
    setNow: (ms: number) => {
      now = ms;
    },
  };
}
