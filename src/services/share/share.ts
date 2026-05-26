import { Platform } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import type { MutableRefObject } from 'react';
import type { View } from 'react-native';

export async function shareViewRef(ref: MutableRefObject<View | null>): Promise<boolean> {
  try {
    if (!ref.current) return false;
    const uri = await captureRef(ref.current, {
      format: 'png',
      quality: 1,
      result: Platform.OS === 'android' ? 'tmpfile' : 'tmpfile',
    });
    const available = await Sharing.isAvailableAsync();
    if (!available) return false;
    await Sharing.shareAsync(uri, {
      mimeType: 'image/png',
      dialogTitle: 'Share your ZenDoku win',
    });
    return true;
  } catch {
    return false;
  }
}
