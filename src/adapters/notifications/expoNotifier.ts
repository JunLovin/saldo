import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

import type { NotificationContent, Notifier } from '@/application/ports';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const toContent = ({ title, body, url }: NotificationContent) => ({ title, body, data: url ? { url } : {} });

export const expoNotifier: Notifier = {
  async isAllowed() {
    return (await Notifications.getPermissionsAsync()).granted;
  },
  async requestPermission() {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted || !current.canAskAgain) return current.granted;
    return (await Notifications.requestPermissionsAsync()).granted;
  },
  async scheduleAt(id, at, content) {
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: toContent(content),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
    });
  },
  async scheduleDaily(id, hour, minute, content) {
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: toContent(content),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
    });
  },
  async cancel(id) {
    await Notifications.cancelScheduledNotificationAsync(id);
  },
};

export function useNotificationUrl(onUrl: (url: string) => void) {
  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const url = response?.notification.request.content.data?.url;
    if (typeof url !== 'string' || response?.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    Notifications.clearLastNotificationResponse();
    onUrl(url);
  }, [response, onUrl]);
}
