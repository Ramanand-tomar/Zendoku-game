import { useCallback } from 'react';
import {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';

export function useShake(intensity = 8, durationPerStep = 50) {
  const x = useSharedValue(0);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
  }));

  const trigger = useCallback(() => {
    x.value = withSequence(
      withTiming(-intensity, { duration: durationPerStep, easing: Easing.linear }),
      withTiming(intensity, { duration: durationPerStep, easing: Easing.linear }),
      withTiming(-intensity * 0.6, { duration: durationPerStep, easing: Easing.linear }),
      withTiming(intensity * 0.6, { duration: durationPerStep, easing: Easing.linear }),
      withTiming(0, { duration: durationPerStep, easing: Easing.linear }),
    );
  }, [x, intensity, durationPerStep]);

  return { style, trigger };
}
