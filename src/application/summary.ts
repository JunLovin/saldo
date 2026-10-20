import { dayTotals, type DayTotals } from '@/domain/balance';
import { dayKey } from '@/domain/time';
import type { Category, FreeTime, Session } from '@/domain/types';

import type { Deps } from './ports';

export type Today = {
  dayKey: string;
  categories: Category[];
  openSession: Session | null;
  openFreeTime: FreeTime | null;
  sessions: Session[];
  freeTimes: FreeTime[];
  totalsAt(now: number): DayTotals;
};

export function summaryUseCases({ repos, clock }: Deps) {
  return {
    async today(): Promise<Today> {
      const key = dayKey(clock.now());
      const [categories, openSession, openFreeTime, sessions, freeTimes] = await Promise.all([
        repos.categories.list(),
        repos.sessions.open(),
        repos.freeTimes.open(),
        repos.sessions.inDays(key, key),
        repos.freeTimes.inDays(key, key),
      ]);
      return { dayKey: key, categories, openSession, openFreeTime, sessions, freeTimes, totalsAt: (now) => dayTotals(sessions, freeTimes, now) };
    },
  };
}
