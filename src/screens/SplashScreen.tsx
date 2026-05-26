import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { MotiView } from 'moti';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme, spacing } from '../theme';
import { ThemedText } from '../components/ui/ThemedText';

const LOGO_SIZE = 160;

export function SplashScreen() {
  const theme = useTheme();
  const pulse = useSharedValue(0);

  React.useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 900, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  }, [pulse]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.15 + pulse.value * 0.25,
    transform: [{ scale: 1 + pulse.value * 0.12 }],
  }));

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <View style={styles.center}>
        <View style={styles.logoWrap}>
          <Animated.View
            style={[
              styles.glow,
              { backgroundColor: theme.accent, shadowColor: theme.accent },
              glowStyle,
            ]}
          />
          <MotiView
            from={{ opacity: 0, scale: 0.6, rotate: '-8deg' }}
            animate={{ opacity: 1, scale: 1, rotate: '0deg' }}
            transition={{ type: 'spring', damping: 10, stiffness: 160 }}
          >
            <Image
              source={require('../../assets/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </MotiView>
        </View>

        <MotiView
          from={{ opacity: 0, translateY: 12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 250 }}
        >
          <ThemedText variant="display" color={theme.text} style={styles.title}>
            ZenDoku
          </ThemedText>
        </MotiView>

        <MotiView
          from={{ opacity: 0, translateY: 8 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 400 }}
        >
          <ThemedText variant="muted" style={styles.tagline}>
            A calm place for your numbers
          </ThemedText>
        </MotiView>
      </View>

      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 800, type: 'timing', duration: 400 }}
        style={styles.footer}
      >
        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <Dot key={i} delay={i * 180} color={theme.accent} />
          ))}
        </View>
        <ThemedText variant="caption" color={theme.textMuted} style={{ marginTop: spacing.sm }}>
          Loading your puzzles
        </ThemedText>
      </MotiView>
    </View>
  );
}

function Dot({ delay, color }: { delay: number; color: string }) {
  const t = useSharedValue(0);
  React.useEffect(() => {
    t.value = 0;
    t.value = withRepeat(
      withSequence(
        withTiming(0, { duration: delay }),
        withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 400, easing: Easing.in(Easing.cubic) }),
        withTiming(0, { duration: 600 }),
      ),
      -1,
      false,
    );
  }, [t, delay]);
  const style = useAnimatedStyle(() => ({
    opacity: 0.35 + t.value * 0.65,
    transform: [{ scale: 0.7 + t.value * 0.5 }],
  }));
  return <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  logoWrap: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: LOGO_SIZE * 1.2,
    height: LOGO_SIZE * 1.2,
    borderRadius: LOGO_SIZE,
    shadowOpacity: 0.6,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 0 },
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: 28,
  },
  title: {
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  tagline: {
    marginTop: spacing.xs,
    textAlign: 'center',
    fontSize: 14,
  },
  footer: {
    position: 'absolute',
    bottom: spacing.xxl + spacing.lg,
    alignItems: 'center',
  },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
