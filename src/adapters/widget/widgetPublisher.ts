import type { WidgetPublisher } from '@/application/ports';
import type { Habit } from '@/domain/types';

export function createWidgetPublisher(_labels: Record<Habit, string>): WidgetPublisher {
  return { publish: async () => {} };
}
