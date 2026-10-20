import { addDays, dayKey, dayRange, dayStart, nextDayStart, toMinutes } from './time';

const at = (y: number, m: number, d: number, h = 0, min = 0) => new Date(y, m - 1, d, h, min).getTime();

describe('time', () => {
  it('assigns hours before 04:00 to the previous day', () => {
    expect(dayKey(at(2026, 10, 21, 0, 30))).toBe('2026-10-20');
    expect(dayKey(at(2026, 10, 21, 3, 59))).toBe('2026-10-20');
    expect(dayKey(at(2026, 10, 21, 4, 0))).toBe('2026-10-21');
  });

  it('crosses month and year boundaries', () => {
    expect(dayKey(at(2027, 1, 1, 1))).toBe('2026-12-31');
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });

  it('computes day boundaries at 04:00 local time', () => {
    expect(dayStart('2026-10-20')).toBe(at(2026, 10, 20, 4));
    expect(nextDayStart(at(2026, 10, 21, 2))).toBe(at(2026, 10, 21, 4));
    expect(nextDayStart(at(2026, 10, 21, 22))).toBe(at(2026, 10, 22, 4));
  });

  it('lists the last n days ending today', () => {
    expect(dayRange('2026-10-02', 3)).toEqual(['2026-09-30', '2026-10-01', '2026-10-02']);
  });

  it('floors minutes and clamps negatives', () => {
    expect(toMinutes(119_999)).toBe(1);
    expect(toMinutes(-5)).toBe(0);
  });
});
