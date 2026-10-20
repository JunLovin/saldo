import { formatClock, formatMinutes } from './format';

describe('format', () => {
  it('formats minutes as hours and minutes', () => {
    expect(formatMinutes(0)).toBe('0 min');
    expect(formatMinutes(45)).toBe('45 min');
    expect(formatMinutes(60)).toBe('1 h');
    expect(formatMinutes(80)).toBe('1 h 20 min');
    expect(formatMinutes(-25)).toBe('−25 min');
    expect(formatMinutes(-125)).toBe('−2 h 5 min');
  });

  it('formats a running clock', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(65_000)).toBe('1:05');
    expect(formatClock(3_726_000)).toBe('1:02:06');
    expect(formatClock(-61_000)).toBe('−1:01');
  });
});
