import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Overview } from '@/application/history';
import { getApp } from '@/container';
import { weekday } from '@/domain/time';
import type { DaySummary } from '@/domain/week';
import { Card } from '@/ui/Card';
import { formatMinutes } from '@/ui/format';
import { HABIT_LABEL } from '@/ui/habits';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';
import { radius, spacing, useTheme } from '@/ui/theme';

const WEEKDAYS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
const WEEKDAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const CHART_HEIGHT = 120;

const yesNo = (v: boolean | null) => (v === null ? '—' : v ? 'Sí' : 'No');

export default function HistoryScreen() {
  const colors = useTheme();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      getApp()
        .then((app) => app.history.overview())
        .then(setOverview);
    }, []),
  );

  if (!overview) return <Screen title="Historial" />;

  const max = Math.max(1, ...overview.week.map((d) => d.productiveMin));
  const day: DaySummary = overview.week.find((d) => d.dayKey === selected) ?? overview.week[overview.week.length - 1];
  const totals = overview.week.reduce((t, d) => ({ productive: t.productive + d.productiveMin, earned: t.earned + d.earnedMin, spent: t.spent + d.spentMin }), { productive: 0, earned: 0, spent: 0 });

  return (
    <Screen title="Historial">
      <View style={styles.grid}>
        {overview.streaks.map((s) => (
          <Card key={s.habit} style={styles.streak}>
            <Text variant="caption" muted>
              {HABIT_LABEL[s.habit]}
            </Text>
            <Text variant="title" accessibilityLabel={`Racha de ${HABIT_LABEL[s.habit]}: ${s.days} días`}>
              {s.days} {s.days === 1 ? 'día' : 'días'}
            </Text>
            <Text variant="caption" style={{ color: s.doneToday ? colors.accent : colors.muted }}>
              {s.doneToday ? 'Hoy ✓' : 'Hoy pendiente'}
            </Text>
          </Card>
        ))}
      </View>

      <Card>
        <Text variant="caption" muted>
          Minutos productivos · últimos 7 días
        </Text>
        <View style={[styles.chart, { borderBottomColor: colors.border }]}>
          {overview.week.map((d) => {
            const active = d.dayKey === day.dayKey;
            return (
              <Pressable
                key={d.dayKey}
                style={styles.column}
                onPress={() => setSelected(d.dayKey)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${WEEKDAY_NAMES[weekday(d.dayKey)]}: ${formatMinutes(d.productiveMin)} productivos`}>
                <View
                  style={[
                    styles.bar,
                    { height: Math.max(2, (d.productiveMin / max) * CHART_HEIGHT), backgroundColor: active ? colors.accent : colors.muted, opacity: active ? 1 : 0.45 },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>
        <View style={styles.labels}>
          {overview.week.map((d) => (
            <Text key={d.dayKey} variant="caption" style={[styles.label, { color: d.dayKey === day.dayKey ? colors.text : colors.muted }]}>
              {WEEKDAYS[weekday(d.dayKey)]}
            </Text>
          ))}
        </View>
      </Card>

      <Card>
        <Text variant="caption" muted>
          {day.dayKey === overview.today ? 'Hoy' : `${WEEKDAY_NAMES[weekday(day.dayKey)]} ${day.dayKey.slice(8)}`}
        </Text>
        <Detail label="Productivo" value={formatMinutes(day.productiveMin)} />
        <Detail label="Ganado" value={formatMinutes(day.earnedMin)} />
        <Detail label="Gastado" value={formatMinutes(day.spentMin)} />
        <Detail label="Leí" value={yesNo(day.checkIn?.read ?? null)} />
        <Detail label="Dormí a tiempo" value={yesNo(day.checkIn?.sleptOnTime ?? null)} />
        <Detail label="Día" value={day.checkIn?.rating ? `${day.checkIn.rating}/5` : '—'} />
      </Card>

      <Text variant="caption" muted>
        Semana: productivo {formatMinutes(totals.productive)} · ganado {formatMinutes(totals.earned)} · gastado {formatMinutes(totals.spent)}
      </Text>
    </Screen>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text muted>{label}</Text>
      <Text>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  streak: { flexBasis: '48%', flexGrow: 1 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: CHART_HEIGHT, gap: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  column: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  bar: { width: '70%', borderTopLeftRadius: radius.md / 3, borderTopRightRadius: radius.md / 3 },
  labels: { flexDirection: 'row', gap: spacing.sm },
  label: { flex: 1, textAlign: 'center' },
  detail: { flexDirection: 'row', justifyContent: 'space-between' },
});
