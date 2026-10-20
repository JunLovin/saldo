import { Pressable, StyleSheet } from 'react-native';

import { Text } from './Text';
import { radius, spacing, useTheme } from './theme';

type Variant = 'primary' | 'secondary' | 'danger';

export function Button({ title, onPress, variant = 'primary', disabled }: { title: string; onPress: () => void; variant?: Variant; disabled?: boolean }) {
  const colors = useTheme();
  const background = variant === 'primary' ? colors.accent : colors.surface;
  const color = variant === 'primary' ? colors.onAccent : variant === 'danger' ? colors.negative : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.base, { backgroundColor: background, borderColor: colors.border, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}>
      <Text style={[styles.label, { color }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 52, borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.md },
  label: { fontWeight: '600' },
});
