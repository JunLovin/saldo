import { currentStreak, habitDays, streaks, topStreak } from './streaks';
import type { Category, CheckIn, Session } from './types';

const reading: Category = { id: 1, name: 'Lectura', habit: 'reading', rule: { kind: 'fixed', earnMin: 10, minDurationMin: 10 }, sort: 0, archived: false };
const project: Category = { id: 2, name: 'Proyecto', habit: 'project', rule: { kind: 'ratio', earnMin: 1, perMin: 2, minDurationMin: 20 }, sort: 1, archived: false };

const session = (categoryId: number, dayKey: string, minutes: number): Session => ({
  id: Math.random(),
  categoryId,
  dayKey,
  startedAt: 0,
  pausedAt: null,
  pausedMs: 0,
  endedAt: minutes * 60_000,
  earnedMin: 0,
});
const checkIn = (dayKey: string, read: boolean | null, sleptOnTime: boolean | null): CheckIn => ({ dayKey, read, sleptOnTime, rating: null });

describe('streaks', () => {
  it('counts consecutive days ending today', () => {
    expect(currentStreak(new Set(['2026-10-18', '2026-10-19', '2026-10-20']), '2026-10-20')).toBe(3);
  });

  it('keeps the streak alive while today is still pending', () => {
    expect(currentStreak(new Set(['2026-10-18', '2026-10-19']), '2026-10-20')).toBe(2);
  });

  it('breaks after a missed day', () => {
    expect(currentStreak(new Set(['2026-10-17', '2026-10-18']), '2026-10-20')).toBe(0);
  });

  it('counts reading from check-ins or reading sessions', () => {
    const days = habitDays('reading', [session(1, '2026-10-19', 15)], [reading], [checkIn('2026-10-20', true, null)]);
    expect([...days].sort()).toEqual(['2026-10-19', '2026-10-20']);
  });

  it('ignores sessions below the category minimum and unfinished ones', () => {
    const running = { ...session(2, '2026-10-20', 0), endedAt: null };
    expect(habitDays('project', [session(2, '2026-10-20', 19), running], [project], []).size).toBe(0);
  });

  it('derives sleep only from check-ins', () => {
    const days = habitDays('sleep', [], [], [checkIn('2026-10-20', null, true), checkIn('2026-10-19', true, false)]);
    expect([...days]).toEqual(['2026-10-20']);
  });

  it('picks the longest current streak as the top one', () => {
    const all = streaks('2026-10-20', [session(2, '2026-10-20', 30)], [reading, project], [checkIn('2026-10-19', true, true), checkIn('2026-10-20', true, true)]);
    expect(topStreak(all)).toEqual({ habit: 'reading', days: 2, doneToday: true });
    expect(all.find((s) => s.habit === 'exercise')).toEqual({ habit: 'exercise', days: 0, doneToday: false });
    expect(topStreak(streaks('2026-10-20', [], [], []))).toBeNull();
  });
});
