import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from './Text';
import { radius, spacing, useTheme } from './theme';

export function Chips<T extends string | number | null>({ options, value, onChange }: { options: { label: string; value: T }[]; value: T; onChange: (v: T) => void }) {
  const colors = useTheme();
  return (
    <View style={styles.root} accessibilityRole="radiogroup">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={[styles.chip, { borderColor: selected ? colors.accent : colors.border, backgroundColor: selected ? colors.surface : 'transparent' }]}>
            <Text variant="caption" style={{ color: selected ? colors.text : colors.muted }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
});
