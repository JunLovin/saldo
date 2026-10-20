import { Alert } from 'react-native';
import { create } from 'zustand';

import type { Today } from '@/application/summary';
import { type App, getApp } from '@/container';

import { errorMessage } from './errors';

type State = { today: Today | null; refresh(): Promise<void> };

export const useStore = create<State>((set) => ({
  today: null,
  refresh: async () => set({ today: await (await getApp()).summary.today() }),
}));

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
