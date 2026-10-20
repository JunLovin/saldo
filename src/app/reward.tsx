import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/ui/Button';
import { formatMinutes } from '@/ui/format';
import { Text } from '@/ui/Text';
import { spacing, useTheme } from '@/ui/theme';

const DURATION_MS = 900;

function useCountUp(target: number) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const start = Date.now();
    let frame = 0;
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / DURATION_MS);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

export default function RewardScreen() {
  const colors = useTheme();
  const params = useLocalSearchParams<{ earned: string; balance: string; duration: string; name: string }>();
  const earned = Number(params.earned) || 0;
  const balance = Number(params.balance) || 0;
  const duration = Number(params.duration) || 0;
  const shown = useCountUp(earned);

  useEffect(() => {
    Haptics.notificationAsync(earned > 0 ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
  }, [earned]);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={styles.center}>
        <Text muted>
          {params.name} · {formatMinutes(duration)}
        </Text>
        {earned > 0 ? (
          <>
            <Text variant="title">¡Ganaste</Text>
            <Animated.View entering={ZoomIn.springify().damping(12)}>
              <Text variant="display" style={[styles.big, { color: colors.accent }]} accessibilityLabel={`${formatMinutes(earned)} ganados`}>
                +{formatMinutes(shown)}
              </Text>
            </Animated.View>
            <Text variant="title">de tiempo libre!</Text>
          </>
        ) : (
          <Text variant="title" style={styles.text}>
            Sesión guardada. Esta vez no llegó al mínimo para sumar saldo.
          </Text>
        )}
        <Animated.View entering={FadeInDown.delay(DURATION_MS)}>
          <Text muted style={styles.text}>
            Saldo de hoy: {formatMinutes(balance)}
          </Text>
        </Animated.View>
      </View>
      <Button title="Seguir" onPress={() => router.back()} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: spacing.lg, gap: spacing.lg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  big: { fontSize: 72 },
  text: { textAlign: 'center' },
});
