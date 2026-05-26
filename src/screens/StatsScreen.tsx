import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ThemedText } from '../components/ui/ThemedText';
import { spacing, useTheme } from '../theme';
import { useStatsStore } from '../store/statsStore';
import { useAchievementsStore } from '../store/achievementsStore';
import { ACHIEVEMENTS } from '../services/achievements/definitions';
import { Difficulty } from '../services/sudoku';
import { AdBanner } from '../components/ads/AdBanner';
import { RootStackParamList } from '../navigation/types';

const DIFFS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

function fmt(ms?: number): string {
  if (!ms) return '—';
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

type Props = NativeStackScreenProps<RootStackParamList, 'Stats'>;

export function StatsScreen({ navigation }: Props) {
  const theme = useTheme();
  const stats = useStatsStore();
  const unlockedCount = useAchievementsStore((s) => Object.keys(s.unlocked).length);

  const winRate = stats.played > 0 ? Math.round((stats.completed / stats.played) * 100) : 0;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText variant="display">Stats</ThemedText>

        <View style={styles.row}>
          <SummaryCard label="Played" value={String(stats.played)} />
          <SummaryCard label="Won" value={String(stats.completed)} />
          <SummaryCard label="Win rate" value={`${winRate}%`} />
        </View>

        <Card style={{ marginTop: spacing.md }}>
          <ThemedText variant="caption">Best times</ThemedText>
          {DIFFS.map((d) => (
            <View key={d} style={styles.bestRow}>
              <ThemedText style={{ textTransform: 'capitalize' }}>{d}</ThemedText>
              <ThemedText weight="700">{fmt(stats.bestTimes[d])}</ThemedText>
            </View>
          ))}
        </Card>

        <Card style={{ marginTop: spacing.md }}>
          <ThemedText variant="caption">Lifetime</ThemedText>
          <Row label="Hints used" value={String(stats.totalHints)} />
          <Row label="Mistakes made" value={String(stats.totalMistakes)} />
        </Card>

        <Card style={{ marginTop: spacing.md }} onPress={() => navigation.navigate('Achievements')}>
          <ThemedText variant="caption">Achievements</ThemedText>
          <View style={styles.bestRow}>
            <ThemedText weight="700">
              {unlockedCount} of {ACHIEVEMENTS.length} unlocked
            </ThemedText>
            <ThemedText color={theme.accent}>View all →</ThemedText>
          </View>
        </Card>

        <View style={{ marginTop: spacing.lg }}>
          <Button
            label="See achievements"
            variant="secondary"
            onPress={() => navigation.navigate('Achievements')}
          />
        </View>
      </ScrollView>
      <AdBanner />
    </SafeAreaView>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <Card style={{ flex: 1 }}>
      <ThemedText variant="caption">{label}</ThemedText>
      <ThemedText weight="800" style={{ fontSize: 22, marginTop: 4 }}>
        {value}
      </ThemedText>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.bestRow}>
      <ThemedText>{label}</ThemedText>
      <ThemedText weight="700">{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  bestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
});
