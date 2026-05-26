import React, { useEffect, useState } from 'react';
import { TextStyle } from 'react-native';
import {
  Easing,
  runOnJS,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ThemedText } from '../ui/ThemedText';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface Props {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  style?: TextStyle;
  color?: string;
  weight?: TextStyle['fontWeight'];
}

export function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  duration = 600,
  style,
  color,
  weight,
}: Props) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(reduced ? value : 0);
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      progress.value = value;
      return;
    }
    progress.value = withTiming(value, {
      duration,
      easing: Easing.out(Easing.cubic),
    });
  }, [value, duration, progress, reduced]);

  useAnimatedReaction(
    () => Math.round(progress.value),
    (v, prev) => {
      if (v !== prev) runOnJS(setDisplay)(v);
    },
  );

  return (
    <ThemedText style={style} color={color} weight={weight}>
      {prefix}
      {display}
      {suffix}
    </ThemedText>
  );
}
