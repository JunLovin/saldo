import { pickSuggestion } from '@/domain/evening';
import { type Activity, DomainError } from '@/domain/types';

import type { Deps } from './ports';

export type ActivityInput = { id?: number; title: string; categoryId: number | null };

export function eveningUseCases({ repos }: Deps, random: () => number = Math.random) {
  return {
    list: () => repos.activities.list(),

    async save(input: ActivityInput): Promise<Activity> {
      const title = input.title.trim();
      if (!title) throw new DomainError('invalid_name');
      if (input.categoryId !== null) {
        const category = await repos.categories.get(input.categoryId);
        if (!category || category.archived) throw new DomainError('category_not_found');
      }
      const all = await repos.activities.list();
      if (input.id === undefined) {
        const sort = all.reduce((max, a) => Math.max(max, a.sort + 1), 0);
        return repos.activities.insert({ title, categoryId: input.categoryId, sort });
      }
      const current = all.find((a) => a.id === input.id);
      if (!current) throw new DomainError('activity_not_found');
      const next = { ...current, title, categoryId: input.categoryId };
      await repos.activities.update(next);
      return next;
    },

    remove: (id: number) => repos.activities.remove(id),

    async suggest(previousId: number | null): Promise<Activity | null> {
      const categories = new Map((await repos.categories.list()).map((c) => [c.id, c]));
      const usable = (await repos.activities.list()).filter((a) => a.categoryId === null || !categories.get(a.categoryId)?.archived);
      return pickSuggestion(usable, previousId, random);
    },
  };
}
