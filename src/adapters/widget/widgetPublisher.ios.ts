import { ExtensionStorage } from '@bacons/apple-targets';

import type { WidgetPublisher } from '@/application/ports';
import type { Habit } from '@/domain/types';

const APP_GROUP = 'group.com.junlovin.saldo';
const storage = new ExtensionStorage(APP_GROUP);

export function createWidgetPublisher(labels: Record<Habit, string>): WidgetPublisher {
  return {
    async publish({ streak, ...rest }) {
      storage.set('snapshot', JSON.stringify({ ...rest, streakLabel: streak ? labels[streak.habit] : null, streakDays: streak?.days ?? 0 }));
      ExtensionStorage.reloadWidget();
    },
  };
}
