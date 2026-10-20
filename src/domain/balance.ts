import { elapsedMs } from './timer';
import { MINUTE_MS, toMinutes } from './time';
import type { FreeTime, Session } from './types';

export type DayTotals = {
  productiveMin: number;
  earnedMin: number;
  spentMs: number;
  balanceMs: number;
};

export function freeTimeMs(f: FreeTime, now: number): number {
  return Math.max(0, (f.endedAt ?? now) - f.startedAt);
}

export function dayTotals(sessions: Session[], freeTimes: FreeTime[], now: number): DayTotals {
  const done = sessions.filter((s) => s.endedAt !== null);
  const productiveMin = done.reduce((sum, s) => sum + toMinutes(elapsedMs(s, now)), 0);
  const earnedMin = done.reduce((sum, s) => sum + (s.earnedMin ?? 0), 0);
  const spentMs = freeTimes.reduce((sum, f) => sum + freeTimeMs(f, now), 0);
  return { productiveMin, earnedMin, spentMs, balanceMs: earnedMin * MINUTE_MS - spentMs };
}

export function balanceMinutes(balanceMs: number): number {
  return balanceMs >= 0 ? Math.floor(balanceMs / MINUTE_MS) : -Math.ceil(-balanceMs / MINUTE_MS);
}
