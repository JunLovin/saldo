import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { expoNotifier } from '@/adapters/notifications/expoNotifier';
import { openExpoDriver } from '@/adapters/sqlite/expoDriver';
import { migrate } from '@/adapters/sqlite/migrations';
import { sqliteRepositories } from '@/adapters/sqlite/repositories';
import { createWidgetPublisher } from '@/adapters/widget/widgetPublisher';
import { categoryUseCases } from '@/application/categories';
import { checkInUseCases } from '@/application/checkIns';
import { eveningUseCases } from '@/application/evening';
import { freeTimeUseCases } from '@/application/freeTime';
import { historyUseCases } from '@/application/history';
import type { Deps } from '@/application/ports';
import { sessionUseCases } from '@/application/sessions';
import { signingUseCases } from '@/application/signing';
import { summaryUseCases } from '@/application/summary';
import { widgetUseCases } from '@/application/widget';
import { HABIT_LABEL } from '@/ui/habits';

const build = (deps: Deps) => ({
  categories: categoryUseCases(deps),
  checkIns: checkInUseCases(deps),
  evening: eveningUseCases(deps),
  sessions: sessionUseCases(deps),
  signing: signingUseCases(deps),
  freeTime: freeTimeUseCases(deps),
  history: historyUseCases(deps),
  summary: summaryUseCases(deps),
  widget: widgetUseCases(deps),
});

export type App = ReturnType<typeof build>;

export const builtAt: number | null = Platform.OS === 'ios' ? Number(Constants.expoConfig?.extra?.builtAt) || null : null;

let instance: Promise<App> | null = null;

export function getApp(): Promise<App> {
  instance ??= (async () => {
    const db = await openExpoDriver('saldo.db');
    await migrate(db);
    const clock = { now: () => Date.now() };
    return build({ repos: sqliteRepositories(db, clock.now), clock, notifier: expoNotifier, widget: createWidgetPublisher(HABIT_LABEL) });
  })();
  return instance;
}

export { useNotificationUrl } from '@/adapters/notifications/expoNotifier';
