import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking } from 'react-native';

import { signingExpiresAt } from '@/application/signing';
import { builtAt, getApp } from '@/container';
import { formatTimeOfDay } from '@/domain/time';
import { Button } from '@/ui/Button';
import { Card, Row } from '@/ui/Card';
import { Field } from '@/ui/Field';
import { Screen } from '@/ui/Screen';
import { run } from '@/ui/store';
import { Text } from '@/ui/Text';

export default function SettingsScreen() {
  const [time, setTime] = useState('');
  const [allowed, setAllowed] = useState(true);

  useFocusEffect(
    useCallback(() => {
      getApp().then(async (app) => {
        setTime(formatTimeOfDay(await app.checkIns.time()));
        setAllowed(await app.checkIns.ensureReminder());
      });
    }, []),
  );

  const saveTime = async () => {
    const saved = await run((app) => app.checkIns.setTime(time));
    if (saved) setTime(formatTimeOfDay(saved));
  };

  return (
    <Screen title="Ajustes" action={{ label: 'Listo', onPress: () => router.back() }}>
      <Card>
        <Text variant="caption" muted>
          Check-in nocturno
        </Text>
        <Row>
          <Field label="Hora del recordatorio" value={time} onChangeText={setTime} placeholder="22:15" keyboardType="numbers-and-punctuation" maxLength={5} onSubmitEditing={saveTime} />
        </Row>
        <Button title="Guardar hora" variant="secondary" onPress={saveTime} />
        {!allowed && (
          <>
            <Text variant="caption" muted>
              Las notificaciones están desactivadas. Sin ellas no hay recordatorio ni aviso de saldo en 0.
            </Text>
            <Button title="Abrir ajustes del sistema" variant="secondary" onPress={() => Linking.openSettings()} />
          </>
        )}
      </Card>
      {builtAt && (
        <Card>
          <Text variant="caption" muted>
            Instalación con Apple ID gratuito
          </Text>
          <Text>
            Firma válida hasta aprox. el{' '}
            {new Date(signingExpiresAt(builtAt)).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}.
          </Text>
          <Text variant="caption" muted>
            Te aviso un día antes. Para renovarla, vuelve a instalar desde Xcode; tus datos se conservan.
          </Text>
        </Card>
      )}
      <Button title="Reglas de ganancia" variant="secondary" onPress={() => router.push('/categories')} />
      <Button title="Hacer el check-in ahora" variant="secondary" onPress={() => router.push('/checkin')} />
    </Screen>
  );
}
