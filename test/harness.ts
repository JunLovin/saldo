import { migrate } from '@/adapters/sqlite/migrations';
import { sqliteRepositories } from '@/adapters/sqlite/repositories';
import type { Deps, Notifier } from '@/application/ports';

import { openNodeDriver } from './nodeDriver';

export const MIN = 60_000;

export async function setup(start = new Date(2026, 9, 20, 18, 0).getTime()) {
  let now = start;
  const db = openNodeDriver();
  await migrate(db);
  const clock = { now: () => now };
  const scheduled = new Map<string, number>();
  const notifier: Notifier = {
    requestPermission: async () => true,
    scheduleAt: async (id, at) => {
      scheduled.set(id, at);
    },
    cancel: async (id) => {
      scheduled.delete(id);
    },
  };
  const deps: Deps = { repos: sqliteRepositories(db, clock.now), clock, notifier };
  return {
    db,
    deps,
    scheduled,
    advance: (ms: number) => {
      now += ms;
    },
    setNow: (ms: number) => {
      now = ms;
    },
  };
}
