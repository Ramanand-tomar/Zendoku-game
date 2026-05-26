import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useGameStore } from '../../store/gameStore';
import { radius, spacing, useTheme } from '../../theme';
import { ThemedText } from '../ui/ThemedText';
import { AnimatedNumber } from '../celebrate/AnimatedNumber';
import { haptics } from '../../services/haptics/haptics';
import { sound } from '../../services/audio/SoundManager';

interface KeyProps {
  n: number;
  remaining: number;
  notesMode: boolean;
  selectedEmpty: boolean;
  onPress: () => void;
}

function NumKey({ n, remaining, notesMode, selectedEmpty, onPress }: KeyProps) {
  const theme = useTheme();
  const scale = useSharedValue(1);
  const exhausted = remaining <= 0;

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePressIn = () => {
    scale.value = withSpring(0.92, { damping: 14, stiffness: 220 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 200 });
  };

  return (
    <Animated.View style={[{ flex: 1 }, animStyle]}>
      <Pressable
        disabled={exhausted}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        style={({ pressed }) => [
          styles.key,
          {
            backgroundColor: notesMode ? theme.accentSoft : theme.surface,
            borderColor: selectedEmpty && !exhausted ? theme.accent : theme.gridLine,
            borderWidth: selectedEmpty && !exhausted ? 1.5 : 1,
            opacity: exhausted ? 0.55 : pressed ? 0.9 : 1,
          },
        ]}
      >
        <ThemedText
          color={exhausted ? theme.textMuted : theme.accent}
          weight="700"
          style={[styles.num, exhausted && styles.numExhausted]}
        >
          {n}
        </ThemedText>
        {exhausted ? (
          <ThemedText color={theme.success} weight="700" style={styles.doneBadge}>
            ✓ done
          </ThemedText>
        ) : (
          <View style={styles.countRow}>
            <AnimatedNumber
              value={remaining}
              color={theme.textMuted}
              style={styles.count}
              duration={250}
              weight="600"
            />
            <ThemedText color={theme.textMuted} style={styles.countLabel}>
              left
            </ThemedText>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

export function NumberPad() {
  const theme = useTheme();
  const current = useGameStore((s) => s.current);
  const puzzle = useGameStore((s) => s.puzzle);
  const selected = useGameStore((s) => s.selected);
  const enterNumber = useGameStore((s) => s.enterNumber);
  const notesMode = useGameStore((s) => s.notesMode);

  const counts = useMemo(() => {
    const c = new Array(10).fill(0);
    for (let i = 0; i < 81; i++) c[current[i]]++;
    return c;
  }, [current]);

  const selectedEmpty =
    selected != null && puzzle[selected] === 0 && current[selected] === 0;

  const helperText = !selected
    ? 'Tap a cell, then a number'
    : notesMode
    ? 'Notes mode · tap to pencil in'
    : selectedEmpty
    ? 'Tap a number to place it'
    : 'Tap same digit to clear';

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <ThemedText variant="caption" color={theme.textMuted}>
          Numbers
        </ThemedText>
        <ThemedText variant="muted" style={styles.helper} numberOfLines={1}>
          {helperText}
        </ThemedText>
      </View>
      <View style={styles.row}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
          const remaining = 9 - counts[n];
          return (
            <NumKey
              key={n}
              n={n}
              remaining={remaining}
              notesMode={notesMode}
              selectedEmpty={selectedEmpty}
              onPress={() => {
                haptics.tap();
                void sound.play('place');
                enterNumber(n);
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
  },
  header: {
    paddingHorizontal: spacing.xs,
    marginBottom: 4,
    gap: 2,
  },
  helper: {
    fontSize: 11,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  key: {
    aspectRatio: 0.85,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  num: { fontSize: 24, lineHeight: 28 },
  numExhausted: { textDecorationLine: 'line-through' },
  countRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
    marginTop: 2,
  },
  count: { fontSize: 11 },
  countLabel: { fontSize: 9 },
  doneBadge: { fontSize: 10, marginTop: 2 },
});
