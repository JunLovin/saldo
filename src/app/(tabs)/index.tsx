import { useEffect, useState } from 'react';

import type { Today } from '@/application/summary';
import { getApp } from '@/container';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

export default function TodayScreen() {
  const [today, setToday] = useState<Today | null>(null);

  useEffect(() => {
    getApp()
      .then((app) => app.summary.today())
      .then(setToday);
  }, []);

  return (
    <Screen title="Hoy">
      <Text variant="display">0 min</Text>
      <Text muted>Saldo de hoy</Text>
      {today?.categories.map((c) => (
        <Text key={c.id}>{c.name}</Text>
      ))}
    </Screen>
  );
}
