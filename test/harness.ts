import { migrate } from '@/adapters/sqlite/migrations';
import { sqliteRepositories } from '@/adapters/sqlite/repositories';
import type { Deps, Notifier, WidgetSnapshot } from '@/application/ports';

import { openNodeDriver } from './nodeDriver';

export const MIN = 60_000;

export async function setup(start = new Date(2026, 9, 20, 18, 0).getTime()) {
  let now = start;
  const db = openNodeDriver();
  await migrate(db);
  const clock = { now: () => now };
  const scheduled = new Map<string, number>();
  const daily = new Map<string, { hour: number; minute: number; url?: string }>();
  const permission = { allowed: true };
  const notifier: Notifier = {
    isAllowed: async () => permission.allowed,
    requestPermission: async () => permission.allowed,
    scheduleAt: async (id, at) => {
      scheduled.set(id, at);
    },
    scheduleDaily: async (id, hour, minute, content) => {
      daily.set(id, { hour, minute, url: content.url });
    },
    cancel: async (id) => {
      scheduled.delete(id);
      daily.delete(id);
    },
  };
  const published: WidgetSnapshot[] = [];
  const widget = {
    publish: async (snapshot: WidgetSnapshot) => {
      published.push(snapshot);
    },
  };
  const deps: Deps = { repos: sqliteRepositories(db, clock.now), clock, notifier, widget };
  return {
    db,
    deps,
    scheduled,
    daily,
    published,
    permission,
    advance: (ms: number) => {
      now += ms;
    },
    setNow: (ms: number) => {
      now = ms;
    },
  };
}
