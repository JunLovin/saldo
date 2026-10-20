import { nextDayStart } from '@/domain/time';

import { historyUseCases } from './history';
import type { Deps, WidgetSnapshot } from './ports';
import { summaryUseCases } from './summary';

export function widgetUseCases(deps: Deps) {
  const summary = summaryUseCases(deps);
  const history = historyUseCases(deps);

  const snapshot = async (): Promise<WidgetSnapshot> => {
    const now = deps.clock.now();
    const [today, overview] = await Promise.all([summary.today(), history.overview()]);
    const totals = today.totalsAt(now);
    return {
      balanceMs: totals.balanceMs,
      freeTimeRunning: today.openFreeTime !== null,
      productiveMin: totals.productiveMin,
      streak: overview.top && { habit: overview.top.habit, days: overview.top.days },
      asOf: now,
      validUntil: nextDayStart(now),
    };
  };

  return {
    snapshot,
    sync: async () => deps.widget.publish(await snapshot()),
  };
}
