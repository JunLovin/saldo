import { expoNotifier } from '@/adapters/notifications/expoNotifier';
import { openExpoDriver } from '@/adapters/sqlite/expoDriver';
import { migrate } from '@/adapters/sqlite/migrations';
import { sqliteRepositories } from '@/adapters/sqlite/repositories';
import { categoryUseCases } from '@/application/categories';
import { checkInUseCases } from '@/application/checkIns';
import { eveningUseCases } from '@/application/evening';
import { freeTimeUseCases } from '@/application/freeTime';
import { historyUseCases } from '@/application/history';
import type { Deps } from '@/application/ports';
import { sessionUseCases } from '@/application/sessions';
import { summaryUseCases } from '@/application/summary';

const build = (deps: Deps) => ({
  categories: categoryUseCases(deps),
  checkIns: checkInUseCases(deps),
  evening: eveningUseCases(deps),
  sessions: sessionUseCases(deps),
  freeTime: freeTimeUseCases(deps),
  history: historyUseCases(deps),
  summary: summaryUseCases(deps),
});

export type App = ReturnType<typeof build>;

let instance: Promise<App> | null = null;

export function getApp(): Promise<App> {
  instance ??= (async () => {
    const db = await openExpoDriver('saldo.db');
    await migrate(db);
    const clock = { now: () => Date.now() };
    return build({ repos: sqliteRepositories(db, clock.now), clock, notifier: expoNotifier });
  })();
  return instance;
}

export { useNotificationUrl } from '@/adapters/notifications/expoNotifier';
