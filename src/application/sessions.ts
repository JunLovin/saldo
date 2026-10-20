import { balanceMinutes, dayTotals } from '@/domain/balance';
import { earnedMinutes } from '@/domain/rules';
import { dayKey, toMinutes } from '@/domain/time';
import { elapsedMs, pause, resume, stop } from '@/domain/timer';
import { DomainError, type Session } from '@/domain/types';

import type { Deps } from './ports';

export const LONG_SESSION_MIN = 180;

export type FinishResult = { session: Session; durationMin: number; earnedMin: number; balanceMin: number };

export function sessionUseCases({ repos, clock }: Deps) {
  const requireOpen = async () => {
    const open = await repos.sessions.open();
    if (!open) throw new DomainError('no_open_session');
    return open;
  };

  return {
    async start(categoryId: number): Promise<Session> {
      const category = await repos.categories.get(categoryId);
      if (!category || category.archived) throw new DomainError('category_not_found');
      if (await repos.sessions.open()) throw new DomainError('session_running');
      if (await repos.freeTimes.open()) throw new DomainError('free_time_running');
      const now = clock.now();
      return repos.sessions.insert({ categoryId, dayKey: dayKey(now), startedAt: now, pausedAt: null, pausedMs: 0, endedAt: null, earnedMin: null });
    },

    async pause(): Promise<Session> {
      const next = pause(await requireOpen(), clock.now());
      await repos.sessions.update(next);
      return next;
    },

    async resume(): Promise<Session> {
      const next = resume(await requireOpen(), clock.now());
      await repos.sessions.update(next);
      return next;
    },

    async finish(): Promise<FinishResult> {
      const open = await requireOpen();
      const category = await repos.categories.get(open.categoryId);
      if (!category) throw new DomainError('category_not_found');
      const now = clock.now();
      const stopped = stop(open, now);
      const durationMin = toMinutes(elapsedMs(stopped, now));
      const session = { ...stopped, earnedMin: earnedMinutes(category.rule, durationMin) };
      await repos.sessions.update(session);
      const today = dayKey(now);
      const totals = dayTotals(await repos.sessions.inDays(today, today), await repos.freeTimes.inDays(today, today), now);
      return { session, durationMin, earnedMin: session.earnedMin, balanceMin: balanceMinutes(totals.balanceMs) };
    },

    async discard(): Promise<void> {
      await repos.sessions.remove((await requireOpen()).id);
    },
  };
}
