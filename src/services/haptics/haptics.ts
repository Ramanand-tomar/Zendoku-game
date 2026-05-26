import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../../store/settingsStore';

function enabled(): boolean {
  return useSettingsStore.getState().vibrationEnabled;
}

export const haptics = {
  tap: () => {
    if (!enabled()) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },
  select: () => {
    if (!enabled()) return;
    void Haptics.selectionAsync();
  },
  error: () => {
    if (!enabled()) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  },
  success: () => {
    if (!enabled()) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },
};
