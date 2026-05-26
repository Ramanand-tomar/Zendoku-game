import React, { useEffect, useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../theme';

const SCREEN = Dimensions.get('window');
const PARTICLE_COUNT = 80;
const FALL_DURATION = 1800;

interface Particle {
  startX: number;
  driftX: number;
  delay: number;
  rotation: number;
  size: number;
  color: string;
}

interface Props {
  /** Increment this to retrigger the confetti burst. */
  burstKey?: number | string;
}

function buildParticles(palette: { accent: string; success: string; bg: string; text: string }): Particle[] {
  const colors = [palette.accent, palette.success, '#FFD166', '#EF476F', '#06D6A0'];
  return Array.from({ length: PARTICLE_COUNT }, () => ({
    startX: SCREEN.width / 2 + (Math.random() - 0.5) * 80,
    driftX: (Math.random() - 0.5) * SCREEN.width * 0.9,
    delay: Math.random() * 200,
    rotation: (Math.random() - 0.5) * 720,
    size: 6 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
}

function ConfettiPiece({ p }: { p: Particle }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(
      p.delay,
      withTiming(1, { duration: FALL_DURATION, easing: Easing.out(Easing.quad) }),
    );
  }, [t, p.delay]);

  const style = useAnimatedStyle(() => {
    const fall = t.value * (SCREEN.height + 80);
    const drift = t.value * p.driftX;
    const rot = t.value * p.rotation;
    const opacity = t.value < 0.85 ? 1 : 1 - (t.value - 0.85) / 0.15;
    return {
      transform: [
        { translateX: drift },
        { translateY: fall },
        { rotate: `${rot}deg` },
      ],
      opacity,
    };
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          left: p.startX,
          width: p.size,
          height: p.size * 0.6,
          backgroundColor: p.color,
        },
        style,
      ]}
    />
  );
}

export function Confetti({ burstKey }: Props) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const particles = useMemo(() => buildParticles(theme), [theme, burstKey]);

  if (reduced) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {particles.map((p, i) => (
        <ConfettiPiece key={`${String(burstKey ?? 0)}-${i}`} p={p} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    top: -20,
    borderRadius: 2,
  },
});
