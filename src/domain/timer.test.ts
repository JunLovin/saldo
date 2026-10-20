import { elapsedMs, pause, resume, stop } from './timer';
import type { Timer } from './types';

const base: Timer = { startedAt: 1_000, pausedAt: null, pausedMs: 0, endedAt: null };

describe('timer', () => {
  it('derives elapsed time from timestamps only', () => {
    expect(elapsedMs(base, 61_000)).toBe(60_000);
  });

  it('freezes while paused and excludes paused time after resuming', () => {
    const paused = pause(base, 11_000);
    expect(elapsedMs(paused, 99_000)).toBe(10_000);
    const resumed = resume(paused, 41_000);
    expect(resumed.pausedMs).toBe(30_000);
    expect(elapsedMs(resumed, 51_000)).toBe(20_000);
  });

  it('is idempotent for repeated pause and resume', () => {
    const paused = pause(base, 5_000);
    expect(pause(paused, 9_000)).toBe(paused);
    expect(resume(base, 9_000)).toBe(base);
  });

  it('stopping a paused timer folds the pause in', () => {
    const stopped = stop(pause(base, 11_000), 21_000);
    expect(stopped.pausedAt).toBeNull();
    expect(elapsedMs(stopped, 999_999)).toBe(10_000);
  });

  it('never goes negative when the clock moves backwards', () => {
    expect(elapsedMs(base, 0)).toBe(0);
    expect(stop(base, 0).endedAt).toBe(base.startedAt);
    expect(resume(pause(base, 5_000), 1_000).pausedMs).toBe(0);
  });

  it('rejects changes to an ended timer', () => {
    const ended = stop(base, 2_000);
    expect(() => pause(ended, 3_000)).toThrow('timer_ended');
    expect(() => stop(ended, 3_000)).toThrow('timer_ended');
  });
});
