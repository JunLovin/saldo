import { weekSummary } from './week';
import type { FreeTime, Session } from './types';

describe('week', () => {
  it('returns seven days with per-day totals, oldest first', () => {
    const s: Session = { id: 1, categoryId: 1, dayKey: '2026-10-20', startedAt: 0, pausedAt: null, pausedMs: 0, endedAt: 40 * 60_000, earnedMin: 20 };
    const f: FreeTime = { id: 1, dayKey: '2026-10-18', startedAt: 0, endedAt: 15 * 60_000 };
    const week = weekSummary('2026-10-20', [s], [f], [{ dayKey: '2026-10-20', read: true, sleptOnTime: null, rating: 4 }], 0);
    expect(week).toHaveLength(7);
    expect(week[0].dayKey).toBe('2026-10-14');
    expect(week[6]).toMatchObject({ dayKey: '2026-10-20', productiveMin: 40, earnedMin: 20, spentMin: 0, checkIn: { rating: 4 } });
    expect(week[4]).toMatchObject({ dayKey: '2026-10-18', spentMin: 15, checkIn: null });
  });
});
