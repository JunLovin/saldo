import { setup } from '../../test/harness';

import { categoryUseCases } from './categories';
import { eveningUseCases } from './evening';

describe('evening use cases', () => {
  it('ships with a few example activities', async () => {
    const { deps } = await setup();
    expect((await eveningUseCases(deps).list()).map((a) => a.title)).toEqual(['Salir a caminar', 'Avanzar el proyecto 25 min', 'Leer un capítulo']);
  });

  it('adds, edits and removes activities', async () => {
    const { deps } = await setup();
    const evening = eveningUseCases(deps);
    const added = await evening.save({ title: ' Practicar guitarra ', categoryId: null });
    expect(added).toMatchObject({ title: 'Practicar guitarra', sort: 3 });
    await evening.save({ id: added.id, title: 'Guitarra 20 min', categoryId: 1 });
    expect((await evening.list()).at(-1)).toMatchObject({ title: 'Guitarra 20 min', categoryId: 1 });
    await evening.remove(added.id);
    expect(await evening.list()).toHaveLength(3);
  });

  it('validates titles, categories and ids', async () => {
    const { deps } = await setup();
    const evening = eveningUseCases(deps);
    await expect(evening.save({ title: ' ', categoryId: null })).rejects.toThrow('invalid_name');
    await expect(evening.save({ title: 'X', categoryId: 99 })).rejects.toThrow('category_not_found');
    await expect(evening.save({ id: 99, title: 'X', categoryId: null })).rejects.toThrow('activity_not_found');
  });

  it('skips activities whose category was archived', async () => {
    const { deps } = await setup();
    await categoryUseCases(deps).archive(3);
    await categoryUseCases(deps).archive(2);
    const suggestion = await eveningUseCases(deps, () => 0).suggest(null);
    expect(suggestion?.title).toBe('Leer un capítulo');
  });
});
