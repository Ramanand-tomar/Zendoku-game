import React, { useEffect } from 'react';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface Props {
  streak: number;
  size?: number;
}

// Returns 0..3 (off, ember, fire, mega).
function tierFor(streak: number): number {
  if (streak >= 30) return 3;
  if (streak >= 14) return 2;
  if (streak >= 3) return 1;
  if (streak >= 1) return 0.5;
  return 0;
}

const FLAME_PATH =
  'M12 2c1 2.5 4 3.5 4 7 0 1-.4 1.8-1 2.5.4-.2.9-.3 1.5-.3 1.9 0 3.5 1.6 3.5 3.5 0 2.5-2 5.3-8 7.3-6-2-8-4.8-8-7.3 0-1.9 1.6-3.5 3.5-3.5.6 0 1.1.1 1.5.3-.6-.7-1-1.5-1-2.5 0-3.5 3-4.5 4-7z';
const INNER_FLAME_PATH =
  'M12 7c.7 1.5 2.5 2.2 2.5 4.5 0 .7-.3 1.3-.7 1.7.3-.1.6-.2.9-.2 1.2 0 2.3 1 2.3 2.3 0 1.7-1.5 3.5-5 4.7-3.5-1.2-5-3-5-4.7 0-1.3 1.1-2.3 2.3-2.3.3 0 .6.1.9.2-.4-.4-.7-1-.7-1.7C9.5 9.2 11.3 8.5 12 7z';

const TIER_COLORS: Record<string, { outer: string; inner: string }> = {
  off: { outer: '#9AA3B2', inner: '#C0C5CE' },
  ember: { outer: '#FFC857', inner: '#FFE49E' },
  fire: { outer: '#F26B3A', inner: '#FFB54A' },
  fireDeep: { outer: '#E63946', inner: '#FF8A3D' },
  mega: { outer: '#7C3AED', inner: '#F472B6' },
};

export function StreakFlame({ streak, size = 22 }: Props) {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  const tier = tierFor(streak);

  useEffect(() => {
    if (reduced) {
      t.value = 0;
      return;
    }
    t.value = withRepeat(
      withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [t, reduced]);

  const palette =
    tier >= 3
      ? TIER_COLORS.mega
      : tier >= 2
      ? TIER_COLORS.fireDeep
      : tier >= 1
      ? TIER_COLORS.fire
      : tier > 0
      ? TIER_COLORS.ember
      : TIER_COLORS.off;

  const outerProps = useAnimatedProps(() => ({
    fill: interpolateColor(t.value, [0, 1], [palette.outer, palette.inner]) as unknown as string,
    opacity: 0.85 + 0.15 * t.value,
  }));

  const innerProps = useAnimatedProps(() => ({
    fill: interpolateColor(t.value, [0, 1], [palette.inner, '#FFFFFF']) as unknown as string,
    opacity: 0.7 + 0.3 * (1 - t.value),
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <AnimatedPath d={FLAME_PATH} animatedProps={outerProps} />
      <AnimatedPath d={INNER_FLAME_PATH} animatedProps={innerProps} />
    </Svg>
  );
}
