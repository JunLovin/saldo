import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

export default function TodayScreen() {
  return (
    <Screen title="Hoy">
      <Text variant="display">0 min</Text>
      <Text muted>Saldo de hoy</Text>
    </Screen>
  );
}
