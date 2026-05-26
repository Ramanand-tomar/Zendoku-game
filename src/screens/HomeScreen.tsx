import React from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MotiView } from 'moti';
import { Card } from '../components/ui/Card';
import { ThemedText } from '../components/ui/ThemedText';
import { Button } from '../components/ui/Button';
import { spacing, useTheme } from '../theme';
import { useGameStore } from '../store/gameStore';
import { useStatsStore } from '../store/statsStore';
import { useCoinsStore } from '../store/coinsStore';
import { useStreakStore } from '../store/streakStore';
import { StreakFlame } from '../components/celebrate/StreakFlame';
import { AdBanner } from '../components/ads/AdBanner';
import { Difficulty } from '../services/sudoku';
import { calculateFillPct } from '../utils/progress';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const DIFFS: { id: Difficulty; label: string; sub: string }[] = [
  { id: 'easy', label: 'Easy', sub: 'A gentle warm-up' },
  { id: 'medium', label: 'Medium', sub: 'A balanced challenge' },
  { id: 'hard', label: 'Hard', sub: 'Test your patience' },
  { id: 'expert', label: 'Expert', sub: 'Only for the brave' },
];

function fmt(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function HomeScreen({ navigation }: Props) {
  const theme = useTheme();
  const hasActive = useGameStore((s) => s.hasActiveGame);
  const isComplete = useGameStore((s) => s.isComplete);
  const activeDifficulty = useGameStore((s) => s.difficulty);
  const activeElapsed = useGameStore((s) => s.elapsedMs);
  const activeCurrent = useGameStore((s) => s.current);
  const activePuzzle = useGameStore((s) => s.puzzle);
  const newGame = useGameStore((s) => s.newGame);
  const clearGame = useGameStore((s) => s.clearGame);
  const recordStart = useStatsStore((s) => s.recordStart);
  const completed = useStatsStore((s) => s.completed);
  const coins = useCoinsStore((s) => s.balance);
  const streak = useStreakStore((s) => s.current);

  const fillPct = React.useMemo(() => {
    if (!hasActive) return 0;
    return calculateFillPct(activePuzzle, activeCurrent);
  }, [activePuzzle, activeCurrent, hasActive]);

  const beginNewGame = (d: Difficulty) => {
    newGame(d);
    recordStart(d);
    navigation.navigate('Game');
  };

  const startDifficulty = (d: Difficulty) => {
    if (hasActive && !isComplete) {
      Alert.alert(
        'Start a new game?',
        'Your current puzzle progress will be lost.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Start new', style: 'destructive', onPress: () => beginNewGame(d) },
        ],
      );
      return;
    }
    beginNewGame(d);
  };

  const discardActive = () => {
    Alert.alert(
      'Discard puzzle?',
      'Your current progress will be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => clearGame() },
      ],
    );
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <MotiView from={{ opacity: 0, translateY: -8 }} animate={{ opacity: 1, translateY: 0 }}>
          <View style={styles.topRow}>
            <View>
              <ThemedText variant="display" color={theme.text}>
                ZenDoku
              </ThemedText>
              <ThemedText variant="muted">A calm place for your numbers.</ThemedText>
            </View>
            <View style={styles.statsPills}>
              <View style={[styles.pill, styles.pillRow, { backgroundColor: theme.surfaceAlt }]}>
                <StreakFlame streak={streak} size={18} />
                <ThemedText weight="700">{streak}</ThemedText>
              </View>
              <View style={[styles.pill, { backgroundColor: theme.surfaceAlt }]}>
                <ThemedText weight="700">{`🪙 ${coins}`}</ThemedText>
              </View>
            </View>
          </View>
        </MotiView>

        {hasActive && !isComplete && (
          <MotiView
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ delay: 80 }}
          >
            <Card
              onPress={() => navigation.navigate('Game')}
              style={styles.continueCard}
              accent={theme.accent}
            >
              <ThemedText variant="caption" color={theme.accent}>
                Continue
              </ThemedText>
              <View style={styles.continueRow}>
                <View style={{ flex: 1 }}>
                  <ThemedText
                    weight="700"
                    style={{ fontSize: 20, marginTop: spacing.xs, textTransform: 'capitalize' }}
                  >
                    {activeDifficulty}
                  </ThemedText>
                  <ThemedText variant="muted" style={{ marginTop: spacing.xs }}>
                    {fmt(activeElapsed)} elapsed · {fillPct}% filled
                  </ThemedText>
                </View>
                <View style={[styles.progressTrack, { backgroundColor: theme.surfaceAlt }]}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${fillPct}%`, backgroundColor: theme.accent },
                    ]}
                  />
                </View>
              </View>
              <View style={{ marginTop: spacing.sm, alignSelf: 'flex-start' }}>
                <ThemedText
                  variant="muted"
                  onPress={discardActive}
                  style={{ textDecorationLine: 'underline' }}
                >
                  Discard
                </ThemedText>
              </View>
            </Card>
          </MotiView>
        )}

        <ThemedText variant="caption" style={{ marginTop: spacing.lg }}>
          New game
        </ThemedText>

        <View style={styles.grid}>
          {DIFFS.map((d, i) => (
            <MotiView
              key={d.id}
              from={{ opacity: 0, translateY: 12 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ delay: 100 + i * 60 }}
              style={styles.diffCell}
            >
              <Card onPress={() => startDifficulty(d.id)}>
                <ThemedText weight="700" style={{ fontSize: 18 }}>
                  {d.label}
                </ThemedText>
                <ThemedText variant="muted" style={{ marginTop: 4 }}>
                  {d.sub}
                </ThemedText>
              </Card>
            </MotiView>
          ))}
        </View>

        <Card
          onPress={() => navigation.navigate('Daily')}
          style={{ marginTop: spacing.lg }}
          accent={theme.accent}
        >
          <ThemedText variant="caption" color={theme.accent}>
            Daily challenge
          </ThemedText>
          <ThemedText weight="700" style={{ fontSize: 18, marginTop: 4 }}>
            Today's puzzle is waiting
          </ThemedText>
          <ThemedText variant="muted" style={{ marginTop: 4 }}>
            One unique puzzle per day. Build your streak.
          </ThemedText>
        </Card>

        <View style={styles.shortcuts}>
          <Button
            label={`Stats · ${completed} won`}
            variant="secondary"
            style={{ flex: 1 }}
            onPress={() => navigation.navigate('Stats')}
          />
          <Button
            label="Settings"
            variant="secondary"
            style={{ flex: 1 }}
            onPress={() => navigation.navigate('Settings')}
          />
        </View>
      </ScrollView>
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  continueCard: { marginTop: spacing.sm },
  continueRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  progressTrack: {
    width: 80,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  diffCell: { width: '48%' },
  shortcuts: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  statsPills: { flexDirection: 'row', gap: spacing.xs, alignItems: 'center' },
  pill: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: 999 },
  pillRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
