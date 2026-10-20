import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import type { CategoryHabit, Rule } from '@/domain/types';
import { Button } from '@/ui/Button';
import { Card, Row } from '@/ui/Card';
import { Field } from '@/ui/Field';
import { Screen } from '@/ui/Screen';
import { Chips } from '@/ui/Chips';
import { Segmented } from '@/ui/Segmented';
import { run, useStore } from '@/ui/store';
import { Text } from '@/ui/Text';

const HABITS: { label: string; value: CategoryHabit | null }[] = [
  { label: 'Ninguno', value: null },
  { label: 'Proyecto', value: 'project' },
  { label: 'Ejercicio', value: 'exercise' },
  { label: 'Lectura', value: 'reading' },
];

const KINDS: { label: string; value: Rule['kind'] }[] = [
  { label: 'Por minutos', value: 'ratio' },
  { label: 'Fija por sesión', value: 'fixed' },
];

const toInt = (text: string) => (/^\d+$/.test(text.trim()) ? Number(text.trim()) : NaN);

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const existing = useStore((s) => s.today?.categories.find((c) => String(c.id) === id));
  const rule = existing?.rule;

  const [name, setName] = useState(existing?.name ?? '');
  const [habit, setHabit] = useState<CategoryHabit | null>(existing?.habit ?? null);
  const [kind, setKind] = useState<Rule['kind']>(rule?.kind ?? 'ratio');
  const [earn, setEarn] = useState(String(rule?.earnMin ?? 1));
  const [per, setPer] = useState(String(rule?.kind === 'ratio' ? rule.perMin : 2));
  const [min, setMin] = useState(String(rule?.minDurationMin ?? 15));

  const save = async () => {
    const minDurationMin = toInt(min);
    const earnMin = toInt(earn);
    const next: Rule = kind === 'ratio' ? { kind, earnMin, perMin: toInt(per), minDurationMin } : { kind, earnMin, minDurationMin };
    if (await run((app) => app.categories.save({ id: existing?.id, name, habit, rule: next }))) router.back();
  };

  const archive = () =>
    Alert.alert(`¿Archivar ${existing?.name}?`, 'Desaparece de la lista, pero su historial se conserva.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Archivar',
        style: 'destructive',
        onPress: async () => {
          await run((app) => app.categories.archive(existing!.id));
          router.back();
        },
      },
    ]);

  return (
    <Screen title={existing ? 'Editar categoría' : 'Nueva categoría'} action={{ label: 'Cancelar', onPress: () => router.back() }}>
      <Field label="Nombre" value={name} onChangeText={setName} placeholder="Ej. Guitarra" autoFocus={!existing} maxLength={40} />
      <Card>
        <Text variant="caption" muted>
          Regla
        </Text>
        <Segmented options={KINDS} value={kind} onChange={setKind} />
        <Row>
          <Field label="Gana (min)" value={earn} onChangeText={setEarn} keyboardType="number-pad" maxLength={3} />
          {kind === 'ratio' && <Field label="Por cada (min)" value={per} onChangeText={setPer} keyboardType="number-pad" maxLength={3} />}
        </Row>
        <Field label="Duración mínima para que cuente (min)" value={min} onChangeText={setMin} keyboardType="number-pad" maxLength={3} />
      </Card>
      <Card>
        <Text variant="caption" muted>
          Cuenta para la racha de
        </Text>
        <Chips options={HABITS} value={habit} onChange={setHabit} />
      </Card>
      <Button title="Guardar" onPress={save} />
      {existing && <Button title="Archivar" variant="danger" onPress={archive} />}
    </Screen>
  );
}
