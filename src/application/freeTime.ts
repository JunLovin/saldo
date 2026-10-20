import { dayKey } from '@/domain/time';
import { DomainError, type FreeTime } from '@/domain/types';

import type { Deps } from './ports';

export function freeTimeUseCases({ repos, clock }: Deps) {
  return {
    async start(): Promise<FreeTime> {
      if (await repos.freeTimes.open()) throw new DomainError('free_time_running');
      if (await repos.sessions.open()) throw new DomainError('session_running');
      const now = clock.now();
      return repos.freeTimes.insert({ dayKey: dayKey(now), startedAt: now, endedAt: null });
    },

    async stop(): Promise<FreeTime> {
      const open = await repos.freeTimes.open();
      if (!open) throw new DomainError('no_open_free_time');
      const next = { ...open, endedAt: Math.max(clock.now(), open.startedAt) };
      await repos.freeTimes.update(next);
      return next;
    },
  };
}
