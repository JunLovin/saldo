import { balanceMinutes, dayTotals } from './balance';
import type { FreeTime, Session } from './types';

const MIN = 60_000;
const session = (startMin: number, endMin: number | null, earnedMin: number | null): Session => ({
  id: startMin,
  categoryId: 1,
  dayKey: '2026-10-20',
  startedAt: startMin * MIN,
  pausedAt: null,
  pausedMs: 0,
  endedAt: endMin === null ? null : endMin * MIN,
  earnedMin,
});
const free = (startMin: number, endMin: number | null): FreeTime => ({
  id: startMin,
  dayKey: '2026-10-20',
  startedAt: startMin * MIN,
  endedAt: endMin === null ? null : endMin * MIN,
});

describe('balance', () => {
  it('adds earnings from finished sessions and subtracts free time', () => {
    const t = dayTotals([session(0, 50, 25), session(60, 80, 20)], [free(100, 130)], 200 * MIN);
    expect(t).toEqual({ productiveMin: 70, earnedMin: 45, spentMs: 30 * MIN, balanceMs: 15 * MIN });
  });

  it('ignores the running session and counts running free time live', () => {
    const t = dayTotals([session(0, 30, 15), session(40, null, null)], [free(50, null)], 60 * MIN);
    expect(t.productiveMin).toBe(30);
    expect(t.spentMs).toBe(10 * MIN);
  });

  it('allows negative balances', () => {
    const t = dayTotals([session(0, 30, 15)], [free(40, 80)], 100 * MIN);
    expect(balanceMinutes(t.balanceMs)).toBe(-25);
  });

  it('floors partial minutes so any overspend shows as negative', () => {
    expect(balanceMinutes(90_000)).toBe(1);
    expect(balanceMinutes(-90_000)).toBe(-2);
    expect(balanceMinutes(0)).toBe(0);
    expect(balanceMinutes(-1_000)).toBe(-1);
  });
});
