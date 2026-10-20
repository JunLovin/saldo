import { meetsMinimum } from './rules';
import { addDays, toMinutes } from './time';
import { elapsedMs } from './timer';
import type { Category, CheckIn, Habit, Session } from './types';

export const HABITS: Habit[] = ['reading', 'sleep', 'exercise', 'project'];

export function habitDays(habit: Habit, sessions: Session[], categories: Category[], checkIns: CheckIn[]): Set<string> {
  const days = new Set<string>();
  if (habit === 'sleep' || habit === 'reading') {
    for (const c of checkIns) if (habit === 'sleep' ? c.sleptOnTime : c.read) days.add(c.dayKey);
  }
  if (habit === 'sleep') return days;
  const byId = new Map(categories.map((c) => [c.id, c]));
  for (const s of sessions) {
    const category = byId.get(s.categoryId);
    if (s.endedAt === null || category?.habit !== habit) continue;
    if (meetsMinimum(category.rule, toMinutes(elapsedMs(s, s.endedAt)))) days.add(s.dayKey);
  }
  return days;
}

export function currentStreak(days: Set<string>, today: string): number {
  let day = days.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (days.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

export type Streak = { habit: Habit; days: number; doneToday: boolean };

export function streaks(today: string, sessions: Session[], categories: Category[], checkIns: CheckIn[]): Streak[] {
  return HABITS.map((habit) => {
    const days = habitDays(habit, sessions, categories, checkIns);
    return { habit, days: currentStreak(days, today), doneToday: days.has(today) };
  });
}

export function topStreak(all: Streak[]): Streak | null {
  return all.reduce<Streak | null>((best, s) => (s.days > (best?.days ?? 0) ? s : best), null);
}
