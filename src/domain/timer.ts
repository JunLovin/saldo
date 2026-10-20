import { DomainError, type Timer } from './types';

export function elapsedMs(t: Timer, now: number): number {
  return Math.max(0, (t.endedAt ?? t.pausedAt ?? now) - t.startedAt - t.pausedMs);
}

export function pause<T extends Timer>(t: T, now: number): T {
  if (t.endedAt !== null) throw new DomainError('timer_ended');
  if (t.pausedAt !== null) return t;
  return { ...t, pausedAt: Math.max(now, t.startedAt) };
}

export function resume<T extends Timer>(t: T, now: number): T {
  if (t.endedAt !== null) throw new DomainError('timer_ended');
  if (t.pausedAt === null) return t;
  return { ...t, pausedAt: null, pausedMs: t.pausedMs + Math.max(0, now - t.pausedAt) };
}

export function stop<T extends Timer>(t: T, now: number): T {
  if (t.endedAt !== null) throw new DomainError('timer_ended');
  const resumed = resume(t, now);
  return { ...resumed, endedAt: Math.max(now, t.startedAt) };
}
