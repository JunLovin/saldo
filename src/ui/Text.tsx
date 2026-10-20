import { Text as RNText, type TextProps, StyleSheet } from 'react-native';

import { useTheme } from './theme';

type Variant = 'display' | 'title' | 'body' | 'caption';

export function Text({ variant = 'body', muted, style, ...props }: TextProps & { variant?: Variant; muted?: boolean }) {
  const colors = useTheme();
  return <RNText maxFontSizeMultiplier={variant === 'display' ? 1.4 : 2} {...props} style={[styles[variant], { color: muted ? colors.muted : colors.text }, style]} />;
}

const styles = StyleSheet.create({
  display: { fontSize: 56, fontWeight: '700', fontVariant: ['tabular-nums'], letterSpacing: -1 },
  title: { fontSize: 28, fontWeight: '700' },
  body: { fontSize: 17 },
  caption: { fontSize: 13, fontWeight: '500' },
});
