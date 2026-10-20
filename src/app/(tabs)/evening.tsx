import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import type { Activity } from '@/domain/types';
import { getApp } from '@/container';
import { Button } from '@/ui/Button';
import { Card, Row } from '@/ui/Card';
import { Chips } from '@/ui/Chips';
import { Field } from '@/ui/Field';
import { Screen } from '@/ui/Screen';
import { run, useActiveCategories, useStore } from '@/ui/store';
import { Text } from '@/ui/Text';
import { spacing, useTheme } from '@/ui/theme';

type Draft = { id?: number; title: string; categoryId: number | null };
const EMPTY: Draft = { title: '', categoryId: null };

export default function EveningScreen() {
  const colors = useTheme();
  const categories = useActiveCategories();
  const busy = useStore((s) => !!s.today?.openSession || !!s.today?.openFreeTime);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [suggestion, setSuggestion] = useState<Activity | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);

  const load = useCallback(async () => setActivities(await (await getApp()).evening.list()), []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const categoryName = (id: number | null) => categories.find((c) => c.id === id)?.name;

  const suggest = async () => setSuggestion((await run((app) => app.evening.suggest(suggestion?.id ?? null))) ?? null);

  const startSuggested = async (activity: Activity) => {
    if (activity.categoryId === null || !categoryName(activity.categoryId)) {
      router.push({ pathname: '/session/new', params: { hint: activity.title } });
      return;
    }
    if (await run((app) => app.sessions.start(activity.categoryId!))) {
      setSuggestion(null);
      router.navigate('/');
    }
  };

  const save = async () => {
    if (await run((app) => app.evening.save(draft))) {
      setDraft(EMPTY);
      await load();
    }
  };

  const remove = (activity: Activity) =>
    Alert.alert(`¿Borrar "${activity.title}"?`, undefined, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: async () => {
          await run((app) => app.evening.remove(activity.id));
          if (suggestion?.id === activity.id) setSuggestion(null);
          if (draft.id === activity.id) setDraft(EMPTY);
          await load();
        },
      },
    ]);

  return (
    <Screen title="Tarde">
      <Button title="Tengo tiempo libre, ¿qué hago?" onPress={suggest} disabled={activities.length === 0} />

      {suggestion && (
        <Animated.View key={suggestion.id} entering={FadeIn}>
          <Card>
            <Text variant="caption" muted>
              ¿Qué tal si…
            </Text>
            <Text variant="title">{suggestion.title}</Text>
            {categoryName(suggestion.categoryId) && (
              <Text variant="caption" muted>
                Sesión de {categoryName(suggestion.categoryId)}
              </Text>
            )}
            <Row>
              <Button title="Otra" variant="secondary" onPress={suggest} disabled={activities.length < 2} />
              <Button title="Empezar" onPress={() => startSuggested(suggestion)} disabled={busy} />
            </Row>
            {busy && (
              <Text variant="caption" muted>
                Termina primero lo que tienes en curso.
              </Text>
            )}
          </Card>
        </Animated.View>
      )}

      <Text variant="caption" muted>
        Mi menú
      </Text>
      {activities.length === 0 && <Text muted>Escribe actividades cortas que te gustaría hacer en vez de abrir el celular.</Text>}
      {activities.map((a) => (
        <Pressable key={a.id} accessibilityRole="button" accessibilityHint="Editar" onPress={() => setDraft({ id: a.id, title: a.title, categoryId: a.categoryId })}>
          <Card style={draft.id === a.id ? { borderColor: colors.accent } : undefined}>
            <View style={styles.row}>
              <View style={styles.flex}>
                <Text>{a.title}</Text>
                {categoryName(a.categoryId) && (
                  <Text variant="caption" muted>
                    {categoryName(a.categoryId)}
                  </Text>
                )}
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={`Borrar ${a.title}`} hitSlop={12} onPress={() => remove(a)}>
                <Text style={{ color: colors.negative }}>Borrar</Text>
              </Pressable>
            </View>
          </Card>
        </Pressable>
      ))}

      <Card>
        <Field
          label={draft.id ? 'Editar actividad' : 'Nueva actividad'}
          value={draft.title}
          onChangeText={(title) => setDraft({ ...draft, title })}
          placeholder="Ej. Leer un capítulo"
          maxLength={60}
          returnKeyType="done"
          onSubmitEditing={save}
        />
        <Text variant="caption" muted>
          Al empezarla, inicia una sesión de
        </Text>
        <Chips options={[{ label: 'Elegir al empezar', value: null }, ...categories.map((c) => ({ label: c.name, value: c.id }))]} value={draft.categoryId} onChange={(categoryId) => setDraft({ ...draft, categoryId })} />
        <Row>
          {draft.id !== undefined && <Button title="Cancelar" variant="secondary" onPress={() => setDraft(EMPTY)} />}
          <Button title={draft.id ? 'Guardar' : 'Añadir'} onPress={save} disabled={!draft.title.trim()} />
        </Row>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1, gap: spacing.xs },
});
