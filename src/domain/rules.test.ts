import { earnedMinutes, validateRule } from './rules';
import type { Rule } from './types';

const ratio: Rule = { kind: 'ratio', earnMin: 1, perMin: 2, minDurationMin: 25 };
const fixed: Rule = { kind: 'fixed', earnMin: 20, minDurationMin: 20 };

describe('rules', () => {
  it('earns proportionally, floored', () => {
    expect(earnedMinutes(ratio, 50)).toBe(25);
    expect(earnedMinutes(ratio, 51)).toBe(25);
    expect(earnedMinutes({ ...ratio, earnMin: 2, perMin: 3 }, 40)).toBe(26);
  });

  it('earns a fixed amount per qualifying session', () => {
    expect(earnedMinutes(fixed, 20)).toBe(20);
    expect(earnedMinutes(fixed, 180)).toBe(20);
  });

  it('earns nothing below the minimum duration', () => {
    expect(earnedMinutes(ratio, 24)).toBe(0);
    expect(earnedMinutes(fixed, 19)).toBe(0);
    expect(earnedMinutes({ ...fixed, minDurationMin: 0 }, 0)).toBe(0);
  });

  it('rejects invalid rules', () => {
    expect(() => validateRule({ ...ratio, perMin: 0 })).toThrow('invalid_rule');
    expect(() => validateRule({ ...ratio, earnMin: -1 })).toThrow('invalid_rule');
    expect(() => validateRule({ ...fixed, minDurationMin: 1.5 })).toThrow('invalid_rule');
    expect(validateRule(fixed)).toBe(fixed);
  });
});
