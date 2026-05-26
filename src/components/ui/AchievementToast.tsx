import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { MotiView } from 'moti';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { radius, spacing, useTheme } from '../../theme';
import { ThemedText } from './ThemedText';
import { useAchievementsStore } from '../../store/achievementsStore';
import { AchievementDef } from '../../services/achievements/definitions';
import { haptics } from '../../services/haptics/haptics';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const DISPLAY_MS = 2800;

export function AchievementToast() {
  const theme = useTheme();
  const recent = useAchievementsStore((s) => s.recentUnlocks);
  const consume = useAchievementsStore((s) => s.consumeRecent);
  const reduced = useReducedMotion();
  const [queue, setQueue] = useState<AchievementDef[]>([]);
  const [current, setCurrent] = useState<AchievementDef | null>(null);

  const starRotate = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (recent.length > 0) {
      setQueue((q) => [...q, ...recent]);
      consume();
    }
  }, [recent, consume]);

  useEffect(() => {
    if (current || queue.length === 0) return;
    const next = queue[0];
    setQueue((q) => q.slice(1));
    setCurrent(next);
    haptics.success();

    if (!reduced) {
      starRotate.value = 0;
      starRotate.value = withTiming(360, { duration: 700, easing: Easing.out(Easing.cubic) });
      glow.value = 0;
      glow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 700, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.3, { duration: 700, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        true,
      );
    }

    const t = setTimeout(() => {
      setCurrent(null);
      glow.value = 0;
    }, DISPLAY_MS);
    return () => clearTimeout(t);
  }, [queue, current, reduced, starRotate, glow]);

  const starStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${starRotate.value}deg` }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value * 0.35,
    transform: [{ scale: 1 + glow.value * 0.08 }],
  }));

  if (!current) return null;

  return (
    <View pointerEvents="none" style={styles.wrap}>
      <MotiView
        from={{ opacity: 0, translateY: -28, scale: 0.85 }}
        animate={{ opacity: 1, translateY: 0, scale: 1 }}
        exit={{ opacity: 0, translateY: -10 }}
        transition={{ type: 'spring', damping: 12, stiffness: 200 }}
        style={[
          styles.toast,
          { backgroundColor: theme.surface, borderColor: theme.accent, shadowColor: theme.shadow },
        ]}
      >
        <Animated.View
          style={[
            styles.glow,
            { backgroundColor: theme.accent, shadowColor: theme.accent },
            glowStyle,
          ]}
        />
        <View style={styles.inner}>
          <MotiView
            from={{ scale: 0.4 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 8, stiffness: 220 }}
            style={[styles.starWrap, { backgroundColor: theme.accent }]}
          >
            <Animated.View style={starStyle}>
              <ThemedText weight="800" color="#FFFFFF" style={{ fontSize: 22 }}>
                ★
              </ThemedText>
            </Animated.View>
          </MotiView>
          <View style={{ flex: 1 }}>
            <MotiView
              from={{ opacity: 0, translateX: 8 }}
              animate={{ opacity: 1, translateX: 0 }}
              transition={{ delay: 120 }}
            >
              <ThemedText variant="caption" color={theme.accent}>
                Achievement unlocked
              </ThemedText>
            </MotiView>
            <MotiView
              from={{ opacity: 0, translateX: 8 }}
              animate={{ opacity: 1, translateX: 0 }}
              transition={{ delay: 200 }}
            >
              <ThemedText weight="700" style={{ marginTop: 2, fontSize: 16 }}>
                {current.title}
              </ThemedText>
            </MotiView>
            <MotiView
              from={{ opacity: 0, translateX: 8 }}
              animate={{ opacity: 1, translateX: 0 }}
              transition={{ delay: 280 }}
            >
              <ThemedText variant="muted" style={{ marginTop: 2 }}>
                {current.description}
              </ThemedText>
            </MotiView>
          </View>
        </View>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: spacing.xl + spacing.lg,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 100,
  },
  toast: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    width: '88%',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.lg,
    shadowOpacity: 0.6,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  starWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
