import { dayTotals } from './balance';
import { dayRange, toMinutes } from './time';
import type { CheckIn, FreeTime, Session } from './types';

export type DaySummary = {
  dayKey: string;
  productiveMin: number;
  earnedMin: number;
  spentMin: number;
  checkIn: CheckIn | null;
};

const groupBy = <T extends { dayKey: string }>(items: T[]) => {
  const map = new Map<string, T[]>();
  for (const item of items) map.set(item.dayKey, [...(map.get(item.dayKey) ?? []), item]);
  return map;
};

export function weekSummary(today: string, sessions: Session[], freeTimes: FreeTime[], checkIns: CheckIn[], now: number): DaySummary[] {
  const s = groupBy(sessions);
  const f = groupBy(freeTimes);
  const c = new Map(checkIns.map((x) => [x.dayKey, x]));
  return dayRange(today, 7).map((dayKey) => {
    const totals = dayTotals(s.get(dayKey) ?? [], f.get(dayKey) ?? [], now);
    return {
      dayKey,
      productiveMin: totals.productiveMin,
      earnedMin: totals.earnedMin,
      spentMin: toMinutes(totals.spentMs),
      checkIn: c.get(dayKey) ?? null,
    };
  });
}
