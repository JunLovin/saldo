import { Alert } from 'react-native';
import { create } from 'zustand';

import type { CheckInState } from '@/application/checkIns';
import type { Today } from '@/application/summary';
import type { Category } from '@/domain/types';
import { type App, getApp } from '@/container';

import { errorMessage } from './errors';

type State = { today: Today | null; checkIn: CheckInState | null; refresh(): Promise<void> };

export const useStore = create<State>((set) => ({
  today: null,
  checkIn: null,
  refresh: async () => {
    const app = await getApp();
    const [today, checkIn] = await Promise.all([app.summary.today(), app.checkIns.state()]);
    set({ today, checkIn });
    app.widget.sync().catch(() => {});
  },
}));

const NO_CATEGORIES: Category[] = [];

export function useActiveCategories(): Category[] {
  const all = useStore((s) => s.today?.categories ?? NO_CATEGORIES);
  return all.filter((c) => !c.archived);
}

export async function run<T>(action: (app: App) => Promise<T>): Promise<T | undefined> {
  try {
    return await action(await getApp());
  } catch (e) {
    Alert.alert('No se pudo completar', errorMessage(e));
    return undefined;
  } finally {
    await useStore.getState().refresh();
  }
}
