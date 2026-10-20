import { router } from 'expo-router';
import { Pressable } from 'react-native';

import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { describeRule } from '@/ui/describeRule';
import { Screen } from '@/ui/Screen';
import { useStore } from '@/ui/store';
import { Text } from '@/ui/Text';

const HABIT_LABEL = { project: 'Proyecto', exercise: 'Ejercicio', reading: 'Lectura' } as const;

export default function CategoriesScreen() {
  const categories = useStore((s) => s.today?.categories ?? []).filter((c) => !c.archived);

  return (
    <Screen title="Reglas" action={{ label: 'Listo', onPress: () => router.back() }}>
      <Text muted>Cuánto tiempo libre gana cada categoría. Los cambios no alteran sesiones pasadas.</Text>
      {categories.map((c) => (
        <Pressable key={c.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/category/[id]', params: { id: c.id } })}>
          {({ pressed }) => (
            <Card style={{ opacity: pressed ? 0.7 : 1 }}>
              <Text style={{ fontWeight: '600' }}>{c.name}</Text>
              <Text variant="caption" muted>
                {describeRule(c.rule)}
                {c.habit ? ` · racha de ${HABIT_LABEL[c.habit]}` : ''}
              </Text>
            </Card>
          )}
        </Pressable>
      ))}
      <Button title="Nueva categoría" variant="secondary" onPress={() => router.push({ pathname: '/category/[id]', params: { id: 'new' } })} />
    </Screen>
  );
}
