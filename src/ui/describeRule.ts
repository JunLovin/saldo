import type { Rule } from '@/domain/types';

export function describeRule(rule: Rule): string {
  const earn = rule.kind === 'ratio' ? `${rule.earnMin} min por cada ${rule.perMin} min` : `${rule.earnMin} min por sesión`;
  return rule.minDurationMin > 0 ? `${earn} · mínimo ${rule.minDurationMin} min` : earn;
}
