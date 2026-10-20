import { DomainError, type Rule } from './types';

const isWhole = (n: number, min: number) => Number.isInteger(n) && n >= min;

export function validateRule(rule: Rule): Rule {
  if (!isWhole(rule.earnMin, 0) || !isWhole(rule.minDurationMin, 0)) throw new DomainError('invalid_rule');
  if (rule.kind === 'ratio' && !isWhole(rule.perMin, 1)) throw new DomainError('invalid_rule');
  return rule;
}

export function meetsMinimum(rule: Rule, durationMin: number): boolean {
  return durationMin > 0 && durationMin >= rule.minDurationMin;
}

export function earnedMinutes(rule: Rule, durationMin: number): number {
  if (!meetsMinimum(rule, durationMin)) return 0;
  return rule.kind === 'fixed' ? rule.earnMin : Math.floor((durationMin * rule.earnMin) / rule.perMin);
}
