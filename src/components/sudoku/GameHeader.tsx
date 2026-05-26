import React, { useEffect, useRef } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import { useGameStore } from '../../store/gameStore';
import { spacing, useTheme } from '../../theme';
import { ThemedText } from '../ui/ThemedText';

function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function GameHeader() {
  const theme = useTheme();
  const elapsedMs = useGameStore((s) => s.elapsedMs);
  const mistakes = useGameStore((s) => s.mistakes);
  const difficulty = useGameStore((s) => s.difficulty);
  const isPaused = useGameStore((s) => s.isPaused);
  const isComplete = useGameStore((s) => s.isComplete);
  const tick = useGameStore((s) => s.tick);
  const pause = useGameStore((s) => s.pause);
  const resume = useGameStore((s) => s.resume);
  const lastTickRef = useRef<number>(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;
      tick(delta);
    }, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background' || state === 'inactive') pause();
      else lastTickRef.current = Date.now();
    });
    return () => sub.remove();
  }, [pause]);

  return (
    <View style={styles.row}>
      <View>
        <ThemedText variant="caption">{difficulty}</ThemedText>
        <ThemedText color={theme.text} weight="600">
          Mistakes {mistakes}
        </ThemedText>
      </View>
      <Pressable
        onPress={() => (isPaused ? resume() : pause())}
        disabled={isComplete}
        style={styles.timeBox}
      >
        <ThemedText weight="800" style={{ fontSize: 22, color: theme.text }}>
          {formatTime(elapsedMs)}
        </ThemedText>
        <ThemedText variant="muted">{isPaused ? 'Tap to resume' : 'Tap to pause'}</ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  timeBox: { alignItems: 'flex-end' },
});
