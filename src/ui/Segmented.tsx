import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from './Text';
import { radius, spacing, useTheme } from './theme';

export function Segmented<T extends string | null>({ options, value, onChange }: { options: { label: string; value: T }[]; value: T; onChange: (v: T) => void }) {
  const colors = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: colors.background, borderColor: colors.border }]} accessibilityRole="radiogroup">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.label}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={[styles.item, selected && { backgroundColor: colors.surface }]}>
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
  root: { flexDirection: 'row', borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, padding: 3 },
  item: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.md - 3 },
});
