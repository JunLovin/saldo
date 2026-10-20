import { MIN, setup } from '../../test/harness';

import { checkInUseCases } from './checkIns';
import { freeTimeUseCases } from './freeTime';
import { historyUseCases } from './history';
import { sessionUseCases } from './sessions';

const DAY = 24 * 60 * MIN;

describe('history use cases', () => {
  it('builds streaks across days and a seven-day summary', async () => {
    const { deps, advance } = await setup(new Date(2026, 9, 18, 19, 0).getTime());
    const sessions = sessionUseCases(deps);
    for (let i = 0; i < 3; i++) {
      await sessions.start(4);
      advance(15 * MIN);
      await sessions.finish();
      advance(DAY - 15 * MIN);
    }
    await checkInUseCases(deps).save('2026-10-21', { sleptOnTime: true, rating: 5 });
    await freeTimeUseCases(deps).start();
    advance(10 * MIN);
    await freeTimeUseCases(deps).stop();

    const overview = await historyUseCases(deps).overview();
    expect(overview.today).toBe('2026-10-21');
    expect(overview.top).toEqual({ habit: 'reading', days: 3, doneToday: false });
    expect(overview.streaks.find((s) => s.habit === 'sleep')).toEqual({ habit: 'sleep', days: 1, doneToday: true });
    expect(overview.week.map((d) => d.productiveMin)).toEqual([0, 0, 0, 15, 15, 15, 0]);
    expect(overview.week[6]).toMatchObject({ dayKey: '2026-10-21', spentMin: 10, checkIn: { rating: 5 } });
  });
});
