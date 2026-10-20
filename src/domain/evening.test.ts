import { pickSuggestion } from './evening';
import type { Activity } from './types';

const items: Activity[] = [1, 2, 3].map((id) => ({ id, title: `A${id}`, categoryId: null, sort: id }));

describe('pickSuggestion', () => {
  it('returns null when there is nothing to suggest', () => {
    expect(pickSuggestion([], null, () => 0)).toBeNull();
  });

  it('never repeats the previous suggestion when there are alternatives', () => {
    expect(pickSuggestion(items, 1, () => 0)?.id).toBe(2);
    expect(pickSuggestion(items, 3, () => 0.99)?.id).toBe(2);
  });

  it('repeats the only activity available', () => {
    expect(pickSuggestion(items.slice(0, 1), 1, () => 0.5)?.id).toBe(1);
  });

  it('stays in range when random returns 1', () => {
    expect(pickSuggestion(items, null, () => 1)?.id).toBe(3);
  });
});
