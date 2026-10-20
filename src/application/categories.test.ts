import { setup } from '../../test/harness';

import { categoryUseCases } from './categories';
import { sessionUseCases } from './sessions';

describe('category use cases', () => {
  it('creates a category at the end with a trimmed name', async () => {
    const { deps } = await setup();
    const categories = categoryUseCases(deps);
    const created = await categories.save({ name: '  Guitarra ', habit: null, rule: { kind: 'fixed', earnMin: 15, minDurationMin: 15 } });
    expect(created).toMatchObject({ name: 'Guitarra', sort: 4, archived: false });
    expect((await categories.active()).map((c) => c.name)).toEqual(['Deep work', 'Proyecto', 'Ejercicio', 'Lectura', 'Guitarra']);
  });

  it('updates name, habit and rule while keeping order', async () => {
    const { deps } = await setup();
    const categories = categoryUseCases(deps);
    await categories.save({ id: 1, name: 'Foco', habit: 'project', rule: { kind: 'ratio', earnMin: 1, perMin: 3, minDurationMin: 30 } });
    expect(await deps.repos.categories.get(1)).toMatchObject({ name: 'Foco', habit: 'project', sort: 0, rule: { perMin: 3 } });
  });

  it('rejects empty names, invalid rules and unknown ids', async () => {
    const { deps } = await setup();
    const categories = categoryUseCases(deps);
    const rule = { kind: 'fixed', earnMin: 10, minDurationMin: 0 } as const;
    await expect(categories.save({ name: '  ', habit: null, rule })).rejects.toThrow('invalid_name');
    await expect(categories.save({ name: 'X', habit: null, rule: { kind: 'ratio', earnMin: 1, perMin: 0, minDurationMin: 0 } })).rejects.toThrow('invalid_rule');
    await expect(categories.save({ id: 99, name: 'X', habit: null, rule })).rejects.toThrow('category_not_found');
  });

  it('archives without losing history and refuses while running', async () => {
    const { deps } = await setup();
    const categories = categoryUseCases(deps);
    await sessionUseCases(deps).start(2);
    await expect(categories.archive(2)).rejects.toThrow('category_in_use');
    await categories.archive(4);
    expect((await categories.active()).map((c) => c.id)).toEqual([1, 2, 3]);
    expect(await deps.repos.categories.get(4)).toMatchObject({ archived: true });
  });
});
