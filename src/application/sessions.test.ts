import { MIN, setup } from '../../test/harness';

import { BALANCE_ZERO_NOTIFICATION, freeTimeUseCases } from './freeTime';
import { sessionUseCases } from './sessions';
import { summaryUseCases } from './summary';

describe('session use cases', () => {
  it('runs a full session and freezes the earnings', async () => {
    const { deps, advance } = await setup();
    const sessions = sessionUseCases(deps);
    await sessions.start(1);
    advance(20 * MIN);
    await sessions.pause();
    advance(30 * MIN);
    await sessions.resume();
    advance(30 * MIN);
    const result = await sessions.finish();
    expect(result).toMatchObject({ durationMin: 50, earnedMin: 25, balanceMin: 25 });

    const deepWork = (await deps.repos.categories.get(1))!;
    await deps.repos.categories.update({ ...deepWork, rule: { kind: 'fixed', earnMin: 99, minDurationMin: 0 } });
    const today = await summaryUseCases(deps).today();
    expect(today.totalsAt(deps.clock.now()).earnedMin).toBe(25);
  });

  it('survives a restart because state lives in the database', async () => {
    const { deps, advance } = await setup();
    await sessionUseCases(deps).start(2);
    advance(40 * MIN);
    const fresh = sessionUseCases(deps);
    expect((await fresh.finish()).durationMin).toBe(40);
  });

  it('earns nothing below the minimum but still counts productive minutes', async () => {
    const { deps, advance } = await setup();
    const sessions = sessionUseCases(deps);
    await sessions.start(1);
    advance(10 * MIN);
    expect((await sessions.finish()).earnedMin).toBe(0);
    expect((await summaryUseCases(deps).today()).totalsAt(deps.clock.now()).productiveMin).toBe(10);
  });

  it('discards an open session without a trace', async () => {
    const { deps } = await setup();
    const sessions = sessionUseCases(deps);
    await sessions.start(1);
    await sessions.discard();
    const today = await summaryUseCases(deps).today();
    expect(today.openSession).toBeNull();
    expect(today.sessions).toHaveLength(0);
  });

  it('allows only one running timer of any kind', async () => {
    const { deps } = await setup();
    const sessions = sessionUseCases(deps);
    const free = freeTimeUseCases(deps);
    await sessions.start(1);
    await expect(sessions.start(2)).rejects.toThrow('session_running');
    await expect(free.start()).rejects.toThrow('session_running');
    await sessions.discard();
    await free.start();
    await expect(sessions.start(1)).rejects.toThrow('free_time_running');
  });

  it('rejects unknown or archived categories and missing sessions', async () => {
    const { deps } = await setup();
    const sessions = sessionUseCases(deps);
    await expect(sessions.start(999)).rejects.toThrow('category_not_found');
    const reading = (await deps.repos.categories.get(4))!;
    await deps.repos.categories.update({ ...reading, archived: true });
    await expect(sessions.start(4)).rejects.toThrow('category_not_found');
    await expect(sessions.finish()).rejects.toThrow('no_open_session');
  });

  it('attributes a late-night session to the evening it started', async () => {
    const { deps, setNow } = await setup(new Date(2026, 9, 21, 1, 0).getTime());
    const sessions = sessionUseCases(deps);
    expect((await sessions.start(1)).dayKey).toBe('2026-10-20');
    setNow(new Date(2026, 9, 21, 4, 30).getTime());
    expect((await sessions.finish()).session.dayKey).toBe('2026-10-20');
  });
});

describe('free time use cases', () => {
  it('schedules a notification for when the balance hits zero and cancels it on stop', async () => {
    const { deps, advance, scheduled } = await setup();
    const sessions = sessionUseCases(deps);
    const free = freeTimeUseCases(deps);
    await sessions.start(3);
    advance(30 * MIN);
    await sessions.finish();
    await free.start();
    expect(scheduled.get(BALANCE_ZERO_NOTIFICATION)).toBe(deps.clock.now() + 20 * MIN);
    await free.stop();
    expect(scheduled.size).toBe(0);
  });

  it('does not schedule anything without a positive balance', async () => {
    const { deps, scheduled } = await setup();
    await freeTimeUseCases(deps).start();
    expect(scheduled.size).toBe(0);
  });

  it('spends from the balance and can go negative', async () => {
    const { deps, advance } = await setup();
    const sessions = sessionUseCases(deps);
    const free = freeTimeUseCases(deps);
    await sessions.start(3);
    advance(30 * MIN);
    await sessions.finish();
    await free.start();
    advance(25 * MIN);
    const live = await summaryUseCases(deps).today();
    expect(live.openFreeTime).not.toBeNull();
    expect(live.totalsAt(deps.clock.now()).balanceMs).toBe(-5 * MIN);
    await free.stop();
    await expect(free.stop()).rejects.toThrow('no_open_free_time');
  });
});
