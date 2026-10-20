import { router } from 'expo-router';
import { useState } from 'react';

import type { CheckIn, Rating } from '@/domain/types';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Chips } from '@/ui/Chips';
import { Screen } from '@/ui/Screen';
import { run, useStore } from '@/ui/store';
import { Text } from '@/ui/Text';
import { YesNo } from '@/ui/YesNo';

const RATINGS: { label: string; value: Rating | null }[] = [1, 2, 3, 4, 5].map((n) => ({ label: String(n), value: n as Rating }));

export default function CheckInScreen() {
  const state = useStore((s) => s.checkIn);
  const [draft, setDraft] = useState<CheckIn | null>(state?.today ?? null);

  if (!state || !draft) return <Screen title="Check-in" action={{ label: 'Cerrar', onPress: () => router.back() }} />;

  const yesterday = state.yesterday;
  const save = async () => {
    const { dayKey, ...patch } = draft;
    if (await run((app) => app.checkIns.save(dayKey, patch))) router.back();
  };

  return (
    <Screen title="Check-in" action={{ label: 'Cerrar', onPress: () => router.back() }}>
      {yesterday.sleptOnTime === null && (
        <Card>
          <Text>Anoche, ¿te dormiste a tiempo?</Text>
          <YesNo value={null} onChange={(sleptOnTime) => sleptOnTime !== null && run((app) => app.checkIns.save(yesterday.dayKey, { sleptOnTime }))} />
        </Card>
      )}
      <Card>
        <Text>¿Leíste esta noche?</Text>
        <YesNo value={draft.read} onChange={(read) => setDraft({ ...draft, read })} laterLabel="Aún no" />
      </Card>
      <Card>
        <Text>¿Te vas a dormir a tiempo?</Text>
        <YesNo value={draft.sleptOnTime} onChange={(sleptOnTime) => setDraft({ ...draft, sleptOnTime })} laterLabel="Mañana" />
        <Text variant="caption" muted>
          Si eliges “Mañana”, te lo pregunto al despertar.
        </Text>
      </Card>
      <Card>
        <Text>¿Cómo estuvo el día?</Text>
        <Chips options={RATINGS} value={draft.rating} onChange={(rating) => setDraft({ ...draft, rating })} />
      </Card>
      <Button title="Guardar" onPress={save} />
    </Screen>
  );
}
