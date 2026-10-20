import { MIN, setup } from '../../test/harness';

import { freeTimeUseCases } from './freeTime';
import { sessionUseCases } from './sessions';
import { widgetUseCases } from './widget';

describe('widget use cases', () => {
  it('publishes the balance, productive minutes, top streak and day end', async () => {
    const start = new Date(2026, 9, 20, 18, 0).getTime();
    const { deps, advance, published } = await setup(start);
    await sessionUseCases(deps).start(4);
    advance(20 * MIN);
    await sessionUseCases(deps).finish();
    await freeTimeUseCases(deps).start();
    advance(4 * MIN);
    await widgetUseCases(deps).sync();
    expect(published.at(-1)).toEqual({
      balanceMs: 6 * MIN,
      freeTimeRunning: true,
      productiveMin: 20,
      streak: { habit: 'reading', days: 1 },
      asOf: start + 24 * MIN,
      validUntil: new Date(2026, 9, 21, 4, 0).getTime(),
    });
  });

  it('publishes an empty day without a streak', async () => {
    const { deps, published } = await setup();
    await widgetUseCases(deps).sync();
    expect(published.at(-1)).toMatchObject({ balanceMs: 0, freeTimeRunning: false, productiveMin: 0, streak: null });
  });
});
