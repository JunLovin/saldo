import { setup } from '../../test/harness';

import { SIGNING_NOTIFICATION, signingExpiresAt, signingUseCases } from './signing';

const DAY = 24 * 60 * 60 * 1000;

describe('signing use cases', () => {
  it('warns one day before the 7-day profile expires', async () => {
    const { deps, scheduled } = await setup();
    const builtAt = deps.clock.now() - DAY;
    expect(await signingUseCases(deps).scheduleExpiryReminder(builtAt)).toBe(builtAt + 6 * DAY);
    expect(scheduled.get(SIGNING_NOTIFICATION)).toBe(builtAt + 6 * DAY);
  });

  it('skips the reminder when it is already due or notifications are off', async () => {
    const { deps, scheduled, permission } = await setup();
    const signing = signingUseCases(deps);
    expect(await signing.scheduleExpiryReminder(deps.clock.now() - 6 * DAY)).toBeNull();
    permission.allowed = false;
    expect(await signing.scheduleExpiryReminder(deps.clock.now())).toBeNull();
    expect(scheduled.size).toBe(0);
  });

  it('reports the expiry date', () => {
    expect(signingExpiresAt(0)).toBe(7 * DAY);
  });
});
