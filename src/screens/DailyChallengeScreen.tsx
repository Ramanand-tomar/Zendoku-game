import React, { useMemo } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Card } from '../components/ui/Card';
import { ThemedText } from '../components/ui/ThemedText';
import { Button } from '../components/ui/Button';
import { radius, spacing, useTheme } from '../theme';
import { useGameStore } from '../store/gameStore';
import { useStatsStore } from '../store/statsStore';
import { useStreakStore } from '../store/streakStore';
import { StreakFlame } from '../components/celebrate/StreakFlame';
import { StreakProtectionModal } from '../components/sudoku/StreakProtectionModal';
import {
  dailySeed,
  difficultyForDate,
  generateGradedPuzzle,
  todayDateString,
} from '../services/sudoku';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Daily'>;

const HEATMAP_DAYS = 28;

function recentDateStrings(): string[] {
  const out: string[] = [];
  const d = new Date();
  for (let i = HEATMAP_DAYS - 1; i >= 0; i--) {
    const x = new Date(d);
    x.setDate(d.getDate() - i);
    const y = x.getFullYear();
    const m = String(x.getMonth() + 1).padStart(2, '0');
    const day = String(x.getDate()).padStart(2, '0');
    out.push(`${y}-${m}-${day}`);
  }
  return out;
}

export function DailyChallengeScreen({ navigation }: Props) {
  const theme = useTheme();
  const loadFromPuzzle = useGameStore((s) => s.loadFromPuzzle);
  const hasActive = useGameStore((s) => s.hasActiveGame);
  const isComplete = useGameStore((s) => s.isComplete);
  const recordStart = useStatsStore((s) => s.recordStart);
  const streak = useStreakStore();

  const today = todayDateString();
  const diff = difficultyForDate();
  const completedToday = streak.lastCompletedDate === today;
  const days = useMemo(recentDateStrings, []);
  const completedSet = useMemo(() => new Set(streak.completedDates), [streak.completedDates]);

  const beginDaily = () => {
    const puzzle = generateGradedPuzzle(diff, dailySeed());
    loadFromPuzzle(puzzle, { isDaily: true });
    recordStart(diff);
    navigation.navigate('Game');
  };

  const startDaily = () => {
    if (hasActive && !isComplete) {
      Alert.alert(
        'Start today\'s daily?',
        'Your current puzzle progress will be lost.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Start daily', style: 'destructive', onPress: beginDaily },
        ],
      );
      return;
    }
    beginDaily();
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.bg }]}>
      <View style={styles.content}>
        <ThemedText variant="caption" color={theme.accent}>
          Daily challenge
        </ThemedText>
        <ThemedText variant="title">{today}</ThemedText>

        <Card style={{ marginTop: spacing.lg }} accent={completedToday ? theme.success : theme.accent}>
          <View style={styles.streakRow}>
            <View>
              <ThemedText variant="caption">Streak</ThemedText>
              <View style={styles.flameRow}>
                <StreakFlame streak={streak.current} size={32} />
                <ThemedText weight="800" style={{ fontSize: 28 }}>
                  {streak.current}
                </ThemedText>
              </View>
              <ThemedText variant="muted" style={{ marginTop: 2 }}>
                Longest: {streak.longest}
              </ThemedText>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <ThemedText variant="caption">Today</ThemedText>
              <ThemedText
                weight="700"
                color={completedToday ? theme.success : theme.text}
                style={{ fontSize: 18, marginTop: 4 }}
              >
                {completedToday ? 'Done ✓' : `${diff}`}
              </ThemedText>
            </View>
          </View>
          <View style={{ marginTop: spacing.lg }}>
            <Button
              label={completedToday ? 'Play again (no streak credit)' : `Start daily (${diff})`}
              onPress={startDaily}
            />
          </View>
        </Card>

        <Card style={{ marginTop: spacing.md }}>
          <ThemedText variant="caption">Last {HEATMAP_DAYS} days</ThemedText>
          <View style={styles.heatmap}>
            {days.map((d) => {
              const done = completedSet.has(d);
              return (
                <View
                  key={d}
                  style={[
                    styles.heatCell,
                    {
                      backgroundColor: done ? theme.accent : theme.surfaceAlt,
                      opacity: done ? 1 : 0.6,
                    },
                  ]}
                />
              );
            })}
          </View>
        </Card>
      </View>
      <StreakProtectionModal />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: spacing.lg },
  streakRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  flameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  heatmap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: spacing.sm,
  },
  heatCell: {
    width: 22,
    height: 22,
    borderRadius: radius.sm,
  },
});
