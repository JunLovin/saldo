import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { Alert } from 'react-native';

import { LONG_SESSION_MIN } from '@/application/sessions';
import { balanceMinutes } from '@/domain/balance';
import { earnedMinutes } from '@/domain/rules';
import { dayKey, toMinutes } from '@/domain/time';
import { elapsedMs } from '@/domain/timer';
import { Button } from '@/ui/Button';
import { Card, Row } from '@/ui/Card';
import { formatClock, formatMinutes } from '@/ui/format';
import { Screen } from '@/ui/Screen';
import { run, useStore } from '@/ui/store';
import { Text } from '@/ui/Text';
import { useTheme } from '@/ui/theme';
import { useNow } from '@/ui/useNow';
import { YesNo } from '@/ui/YesNo';

export default function TodayScreen() {
  const colors = useTheme();
  const today = useStore((s) => s.today);
  const checkIn = useStore((s) => s.checkIn);
  const refresh = useStore((s) => s.refresh);
  const session = today?.openSession ?? null;
  const freeTime = today?.openFreeTime ?? null;
  const now = useNow(!!session || !!freeTime);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const stale = !!today && !session && !freeTime && dayKey(now) !== today.dayKey;
  useEffect(() => {
    if (stale) refresh();
  }, [stale, refresh]);

  if (!today) return <Screen title="Hoy" />;

  const totals = today.totalsAt(now);
  const sleepPending = checkIn?.yesterday.sleptOnTime === null && new Date(now).getHours() < 12;
  const balance = balanceMinutes(totals.balanceMs);
  const category = session && today.categories.find((c) => c.id === session.categoryId);
  const elapsed = session ? elapsedMs(session, now) : 0;

  const discard = () =>
    Alert.alert('¿Descartar la sesión?', 'No se guardará nada.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: () => run((app) => app.sessions.discard()) },
    ]);

  const finish = async () => {
    const save = async () => {
      const result = await run((app) => app.sessions.finish());
      if (!result) return;
      router.push({
        pathname: '/reward',
        params: { earned: result.earnedMin, balance: result.balanceMin, duration: result.durationMin, name: category?.name ?? '' },
      });
    };
    const minutes = toMinutes(elapsedMs(session!, Date.now()));
    if (minutes < LONG_SESSION_MIN) return save();
    Alert.alert(`¿Guardar ${formatMinutes(minutes)}?`, 'Es una sesión muy larga. ¿Se te olvidó detener el timer?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: () => run((app) => app.sessions.discard()) },
      { text: 'Guardar', onPress: save },
    ]);
  };

  const startFreeTime = () => {
    const start = () => run((app) => app.freeTime.start());
    if (balance > 0) return start();
    Alert.alert('No tienes saldo', `Tu saldo es ${formatMinutes(balance)}. ¿Empezar igual?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Empezar', onPress: start },
    ]);
  };

  return (
    <Screen title="Hoy" action={{ label: 'Ajustes', onPress: () => router.push('/settings') }}>
      {sleepPending && (
        <Card>
          <Text>Anoche, ¿te dormiste a tiempo?</Text>
          <YesNo value={null} onChange={(sleptOnTime) => sleptOnTime !== null && run((app) => app.checkIns.save(checkIn!.yesterday.dayKey, { sleptOnTime }))} />
        </Card>
      )}

      <Card>
        <Text variant="caption" muted>
          {freeTime && totals.balanceMs >= 0 ? 'Te queda' : 'Saldo de hoy'}
        </Text>
        <Text variant="display" style={{ color: balance < 0 ? colors.negative : colors.text }} accessibilityLabel={`Saldo ${formatMinutes(balance)}`}>
          {freeTime ? formatClock(totals.balanceMs) : formatMinutes(balance)}
        </Text>
        <Text variant="caption" muted>
          Ganado {formatMinutes(totals.earnedMin)} · Gastado {formatMinutes(toMinutes(totals.spentMs))} · Productivo {formatMinutes(totals.productiveMin)}
        </Text>
      </Card>

      {session && category && (
        <Card>
          <Text variant="caption" muted>
            {session.pausedAt ? 'En pausa' : 'En curso'} · {category.name}
          </Text>
          <Text variant="display">{formatClock(elapsed)}</Text>
          <Text muted>
            {toMinutes(elapsed) < category.rule.minDurationMin
              ? `Faltan ${formatMinutes(category.rule.minDurationMin - toMinutes(elapsed))} para que cuente`
              : `Vas ganando ${formatMinutes(earnedMinutes(category.rule, toMinutes(elapsed)))}`}
          </Text>
          <Row>
            {session.pausedAt ? (
              <Button title="Reanudar" variant="secondary" onPress={() => run((app) => app.sessions.resume())} />
            ) : (
              <Button title="Pausar" variant="secondary" onPress={() => run((app) => app.sessions.pause())} />
            )}
            <Button title="Terminar" onPress={finish} />
          </Row>
          <Button title="Descartar" variant="danger" onPress={discard} />
        </Card>
      )}

      {freeTime && (
        <Card>
          <Text muted>{totals.balanceMs >= 0 ? 'Disfrútalo. Te aviso cuando llegue a 0.' : `Te pasaste por ${formatClock(-totals.balanceMs)}.`}</Text>
          <Button title="Terminar tiempo libre" onPress={() => run((app) => app.freeTime.stop())} />
        </Card>
      )}

      {!session && !freeTime && (
        <>
          <Button title="Empezar sesión" onPress={() => router.push('/session/new')} />
          <Button title="Empezar tiempo libre" variant="secondary" onPress={startFreeTime} />
        </>
      )}
    </Screen>
  );
}
