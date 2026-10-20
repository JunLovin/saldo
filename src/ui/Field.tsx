import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { Text } from './Text';
import { radius, spacing, useTheme } from './theme';

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const colors = useTheme();
  return (
    <View style={styles.root}>
      <Text variant="caption" muted>
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        {...props}
        style={[styles.input, { color: colors.text, backgroundColor: colors.background, borderColor: colors.border }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.xs, flex: 1 },
  input: { fontSize: 17, minHeight: 48, borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: spacing.md },
});
