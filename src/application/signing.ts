import type { Deps } from './ports';

export const SIGNING_VALID_DAYS = 7;
export const SIGNING_NOTIFICATION = 'signing-expiry';
const DAY_MS = 24 * 60 * 60 * 1000;
const WARN_BEFORE_MS = DAY_MS;

export const signingExpiresAt = (builtAt: number) => builtAt + SIGNING_VALID_DAYS * DAY_MS;

export function signingUseCases({ clock, notifier }: Deps) {
  return {
    async scheduleExpiryReminder(builtAt: number): Promise<number | null> {
      const at = signingExpiresAt(builtAt) - WARN_BEFORE_MS;
      await notifier.cancel(SIGNING_NOTIFICATION);
      if (at <= clock.now() || !(await notifier.isAllowed())) return null;
      await notifier.scheduleAt(SIGNING_NOTIFICATION, at, {
        title: 'Saldo caduca mañana',
        body: 'Conecta el iPhone a la Mac y vuelve a instalar desde Xcode para que siga abriendo. Tus datos se conservan.',
      });
      return at;
    },
  };
}
