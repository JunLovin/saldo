import { setup } from '../../test/harness';

import { CHECK_IN_NOTIFICATION, CHECK_IN_URL, checkInUseCases } from './checkIns';

describe('check-in use cases', () => {
  it('defaults to 22:15 and schedules the daily reminder with a deep link', async () => {
    const { deps, daily } = await setup();
    const checkIns = checkInUseCases(deps);
    expect(await checkIns.time()).toEqual({ hour: 22, minute: 15 });
    expect(await checkIns.ensureReminder()).toBe(true);
    expect(daily.get(CHECK_IN_NOTIFICATION)).toEqual({ hour: 22, minute: 15, url: CHECK_IN_URL });
  });

  it('changes the reminder time and rejects invalid times', async () => {
    const { deps, daily } = await setup();
    const checkIns = checkInUseCases(deps);
    await checkIns.setTime('21:45');
    expect(await checkIns.time()).toEqual({ hour: 21, minute: 45 });
    expect(daily.get(CHECK_IN_NOTIFICATION)).toMatchObject({ hour: 21, minute: 45 });
    await expect(checkIns.setTime('25:00')).rejects.toThrow('invalid_time');
  });

  it('does not schedule without permission', async () => {
    const { deps, daily, permission } = await setup();
    permission.allowed = false;
    expect(await checkInUseCases(deps).ensureReminder()).toBe(false);
    expect(daily.size).toBe(0);
  });

  it('merges partial answers into the same day', async () => {
    const { deps } = await setup(new Date(2026, 9, 20, 22, 20).getTime());
    const checkIns = checkInUseCases(deps);
    await checkIns.save('2026-10-20', { read: true, rating: 4 });
    await checkIns.save('2026-10-20', { sleptOnTime: true });
    expect((await checkIns.state()).today).toEqual({ dayKey: '2026-10-20', read: true, sleptOnTime: true, rating: 4 });
  });

  it('lets the sleep question be answered the next morning', async () => {
    const { deps, setNow } = await setup(new Date(2026, 9, 20, 22, 20).getTime());
    const checkIns = checkInUseCases(deps);
    await checkIns.save('2026-10-20', { read: true });
    setNow(new Date(2026, 9, 21, 7, 30).getTime());
    const state = await checkIns.state();
    expect(state.today.dayKey).toBe('2026-10-21');
    expect(state.yesterday).toMatchObject({ dayKey: '2026-10-20', read: true, sleptOnTime: null });
    await checkIns.save('2026-10-20', { sleptOnTime: false });
    expect((await checkIns.state()).yesterday.sleptOnTime).toBe(false);
  });

  it('treats 01:00 as the same evening and closes older days', async () => {
    const { deps } = await setup(new Date(2026, 9, 21, 1, 0).getTime());
    const checkIns = checkInUseCases(deps);
    expect((await checkIns.state()).today.dayKey).toBe('2026-10-20');
    await expect(checkIns.save('2026-10-18', { read: true })).rejects.toThrow('check_in_closed');
    await expect(checkIns.save('2026-10-20', { rating: 6 as never })).rejects.toThrow('invalid_rating');
  });
});
