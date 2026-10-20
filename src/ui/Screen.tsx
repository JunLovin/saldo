import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from './Text';
import { spacing, useTheme } from './theme';

type Action = { label: string; onPress: () => void };

export function Screen({ title, action, children }: { title: string; action?: Action; children?: ReactNode }) {
  const colors = useTheme();
  return (
    <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text variant="title" accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {action && (
            <Pressable accessibilityRole="button" onPress={action.onPress} hitSlop={12}>
              <Text style={{ color: colors.accent, fontWeight: '600' }}>{action.label}</Text>
            </Pressable>
          )}
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl * 3 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  title: { flexShrink: 1 },
});
