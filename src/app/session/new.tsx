import { router, useLocalSearchParams } from 'expo-router';
import { Pressable } from 'react-native';

import { Card } from '@/ui/Card';
import { describeRule } from '@/ui/describeRule';
import { Screen } from '@/ui/Screen';
import { run, useStore } from '@/ui/store';
import { Text } from '@/ui/Text';

export default function NewSessionScreen() {
  const { hint } = useLocalSearchParams<{ hint?: string }>();
  const categories = useStore((s) => s.today?.categories ?? []).filter((c) => !c.archived);

  const start = async (id: number) => {
    if (await run((app) => app.sessions.start(id))) router.dismissTo('/');
  };

  return (
    <Screen title="¿En qué vas a trabajar?" action={{ label: 'Cerrar', onPress: () => router.back() }}>
      {hint && <Text muted>{hint}</Text>}
      {categories.length === 0 && <Text muted>No tienes categorías activas. Crea una en Reglas.</Text>}
      {categories.map((c) => (
        <Pressable key={c.id} accessibilityRole="button" onPress={() => start(c.id)}>
          {({ pressed }) => (
            <Card style={{ opacity: pressed ? 0.7 : 1 }}>
              <Text style={{ fontWeight: '600' }}>{c.name}</Text>
              <Text variant="caption" muted>
                {describeRule(c.rule)}
              </Text>
            </Card>
          )}
        </Pressable>
      ))}
    </Screen>
  );
}
