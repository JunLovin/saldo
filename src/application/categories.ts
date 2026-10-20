import { validateRule } from '@/domain/rules';
import { type Category, DomainError } from '@/domain/types';

import type { Deps } from './ports';

export type CategoryInput = Pick<Category, 'name' | 'habit' | 'rule'> & { id?: number };

export function categoryUseCases({ repos }: Deps) {
  return {
    async active(): Promise<Category[]> {
      return (await repos.categories.list()).filter((c) => !c.archived);
    },

    async save(input: CategoryInput): Promise<Category> {
      const name = input.name.trim();
      if (!name) throw new DomainError('invalid_name');
      const rule = validateRule(input.rule);
      if (input.id === undefined) {
        const all = await repos.categories.list();
        const sort = all.reduce((max, c) => Math.max(max, c.sort + 1), 0);
        return repos.categories.insert({ name, habit: input.habit, rule, sort, archived: false });
      }
      const current = await repos.categories.get(input.id);
      if (!current) throw new DomainError('category_not_found');
      const next = { ...current, name, habit: input.habit, rule };
      await repos.categories.update(next);
      return next;
    },

    async archive(id: number): Promise<void> {
      const current = await repos.categories.get(id);
      if (!current) throw new DomainError('category_not_found');
      if ((await repos.sessions.open())?.categoryId === id) throw new DomainError('category_in_use');
      await repos.categories.update({ ...current, archived: true });
    },
  };
}
