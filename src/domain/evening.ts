import type { Activity } from './types';

export function pickSuggestion(activities: Activity[], previousId: number | null, random: () => number): Activity | null {
  const pool = activities.length > 1 ? activities.filter((a) => a.id !== previousId) : activities;
  if (pool.length === 0) return null;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}
