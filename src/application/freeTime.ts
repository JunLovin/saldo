import { dayTotals } from '@/domain/balance';
import { dayKey } from '@/domain/time';
import { DomainError, type FreeTime } from '@/domain/types';

import type { Deps } from './ports';

export const BALANCE_ZERO_NOTIFICATION = 'balance-zero';

export function freeTimeUseCases({ repos, clock, notifier }: Deps) {
  return {
    async start(): Promise<FreeTime> {
      if (await repos.freeTimes.open()) throw new DomainError('free_time_running');
      if (await repos.sessions.open()) throw new DomainError('session_running');
      const now = clock.now();
      const key = dayKey(now);
      const freeTime = await repos.freeTimes.insert({ dayKey: key, startedAt: now, endedAt: null });
      const { balanceMs } = dayTotals(await repos.sessions.inDays(key, key), await repos.freeTimes.inDays(key, key), now);
      if (balanceMs > 0 && (await notifier.requestPermission())) {
        await notifier.scheduleAt(BALANCE_ZERO_NOTIFICATION, now + balanceMs, { title: 'Saldo en 0', body: 'Se acabó el tiempo libre que ganaste hoy.' });
      }
      return freeTime;
    },

    async stop(): Promise<FreeTime> {
      const open = await repos.freeTimes.open();
      if (!open) throw new DomainError('no_open_free_time');
      const next = { ...open, endedAt: Math.max(clock.now(), open.startedAt) };
      await repos.freeTimes.update(next);
      await notifier.cancel(BALANCE_ZERO_NOTIFICATION);
      return next;
    },
  };
}
