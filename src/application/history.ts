import { type Streak, streaks, topStreak } from '@/domain/streaks';
import { addDays, dayKey } from '@/domain/time';
import { type DaySummary, weekSummary } from '@/domain/week';

import type { Deps } from './ports';

export const STREAK_LOOKBACK_DAYS = 366;

export type Overview = { today: string; streaks: Streak[]; top: Streak | null; week: DaySummary[] };

export function historyUseCases({ repos, clock }: Deps) {
  return {
    async overview(): Promise<Overview> {
      const now = clock.now();
      const today = dayKey(now);
      const from = addDays(today, -STREAK_LOOKBACK_DAYS);
      const [categories, sessions, freeTimes, checkIns] = await Promise.all([
        repos.categories.list(),
        repos.sessions.inDays(from, today),
        repos.freeTimes.inDays(addDays(today, -6), today),
        repos.checkIns.inDays(from, today),
      ]);
      const all = streaks(today, sessions, categories, checkIns);
      return { today, streaks: all, top: topStreak(all), week: weekSummary(today, sessions, freeTimes, checkIns, now) };
    },
  };
}
