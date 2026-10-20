import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';

import { builtAt, useNotificationUrl } from '@/container';
import { run, useStore } from '@/ui/store';
import { useIsDark, useTheme } from '@/ui/theme';

export default function RootLayout() {
  const isDark = useIsDark();
  const colors = useTheme();
  const base = isDark ? DarkTheme : DefaultTheme;

  useNotificationUrl(useCallback((url: string) => router.push(url.replace('saldo://', '/') as never), []));

  useEffect(() => {
    const { refresh } = useStore.getState();
    refresh();
    run(async (app) => {
      await app.checkIns.ensureReminder();
      if (builtAt) await app.signing.scheduleExpiryReminder(builtAt);
    });
    const sub = AppState.addEventListener('change', (state) => state === 'active' && refresh());
    return () => sub.remove();
  }, []);

  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, background: colors.background, card: colors.surface, text: colors.text, primary: colors.accent } }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="session/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="reward" options={{ presentation: 'modal' }} />
        <Stack.Screen name="checkin" options={{ presentation: 'modal' }} />
        <Stack.Screen name="settings" />
        <Stack.Screen name="categories" />
        <Stack.Screen name="category/[id]" options={{ presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  );
}
