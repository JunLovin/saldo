import { addDays, dayKey, formatTimeOfDay, parseTimeOfDay, type TimeOfDay } from '@/domain/time';
import { type CheckIn, DomainError } from '@/domain/types';

import type { Deps } from './ports';

export const CHECK_IN_NOTIFICATION = 'nightly-check-in';
export const CHECK_IN_URL = 'saldo://checkin';
const CHECK_IN_TIME_KEY = 'check_in_time';
const DEFAULT_TIME: TimeOfDay = { hour: 22, minute: 15 };

export type CheckInPatch = Partial<Omit<CheckIn, 'dayKey'>>;

export type CheckInState = { today: CheckIn; yesterday: CheckIn };

const blank = (key: string): CheckIn => ({ dayKey: key, read: null, sleptOnTime: null, rating: null });

export function checkInUseCases({ repos, clock, notifier }: Deps) {
  const time = async () => parseTimeOfDay((await repos.settings.get(CHECK_IN_TIME_KEY)) ?? '') ?? DEFAULT_TIME;

  const schedule = async (at: TimeOfDay) => {
    await notifier.cancel(CHECK_IN_NOTIFICATION);
    await notifier.scheduleDaily(CHECK_IN_NOTIFICATION, at.hour, at.minute, {
      title: 'Check-in nocturno',
      body: '¿Leíste? ¿Te vas a dormir a tiempo? ¿Cómo estuvo el día?',
      url: CHECK_IN_URL,
    });
  };

  return {
    time,

    async setTime(text: string): Promise<TimeOfDay> {
      const parsed = parseTimeOfDay(text);
      if (!parsed) throw new DomainError('invalid_time');
      await repos.settings.set(CHECK_IN_TIME_KEY, formatTimeOfDay(parsed));
      if (await notifier.requestPermission()) await schedule(parsed);
      return parsed;
    },

    async ensureReminder(): Promise<boolean> {
      if (!(await notifier.requestPermission())) return false;
      await schedule(await time());
      return true;
    },

    async state(): Promise<CheckInState> {
      const today = dayKey(clock.now());
      const yesterday = addDays(today, -1);
      return {
        today: (await repos.checkIns.get(today)) ?? blank(today),
        yesterday: (await repos.checkIns.get(yesterday)) ?? blank(yesterday),
      };
    },

    async save(key: string, patch: CheckInPatch): Promise<CheckIn> {
      const today = dayKey(clock.now());
      if (key !== today && key !== addDays(today, -1)) throw new DomainError('check_in_closed');
      if (patch.rating != null && !(Number.isInteger(patch.rating) && patch.rating >= 1 && patch.rating <= 5)) throw new DomainError('invalid_rating');
      const next = { ...((await repos.checkIns.get(key)) ?? blank(key)), ...patch, dayKey: key };
      await repos.checkIns.save(next);
      return next;
    },
  };
}
