import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MotiView } from 'moti';
import { Card } from '../components/ui/Card';
import { ThemedText } from '../components/ui/ThemedText';
import { Button } from '../components/ui/Button';
import { ShareableCard } from '../components/sudoku/ShareableCard';
import { shareViewRef } from '../services/share/share';
import { Confetti } from '../components/celebrate/Confetti';
import { AnimatedNumber } from '../components/celebrate/AnimatedNumber';
import { StreakFlame } from '../components/celebrate/StreakFlame';
import { spacing, useTheme } from '../theme';
import { useGameStore } from '../store/gameStore';
import { useStatsStore } from '../store/statsStore';
import { useCoinsStore } from '../store/coinsStore';
import { useStreakStore } from '../store/streakStore';
import { useAchievementsStore } from '../store/achievementsStore';
import { haptics } from '../services/haptics/haptics';
import { sound } from '../services/audio/SoundManager';
import { AdManager } from '../services/ads/AdManager';
import { AdBanner } from '../components/ads/AdBanner';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Victory'>;

function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function VictoryScreen({ navigation }: Props) {
  const theme = useTheme();
  const difficulty = useGameStore((s) => s.difficulty);
  const elapsedMs = useGameStore((s) => s.elapsedMs);
  const mistakes = useGameStore((s) => s.mistakes);
  const hintsUsed = useGameStore((s) => s.hintsUsed);
  const isDaily = useGameStore((s) => s.isDaily);
  const solution = useGameStore((s) => s.solution);
  const newGame = useGameStore((s) => s.newGame);
  const clearGame = useGameStore((s) => s.clearGame);
  const shareRef = useRef<View>(null);

  const bestTimes = useStatsStore((s) => s.bestTimes);
  const totalCompleted = useStatsStore((s) => s.completed);
  const awardCoins = useCoinsStore((s) => s.awardForWin);
  const recordDailyCompletion = useStreakStore((s) => s.recordDailyCompletion);
  const streakCurrent = useStreakStore((s) => s.current);
  const evaluateAchievements = useAchievementsStore((s) => s.evaluate);

  const [coinsEarned, setCoinsEarned] = useState(0);
  const [rewardedBonus, setRewardedBonus] = useState(0);
  const [rewardedClaimed, setRewardedClaimed] = useState(false);
  const hasRunRef = useRef(false);
  const earnCoins = useCoinsStore((s) => s.earn);

  useEffect(() => {
    if (hasRunRef.current) return;
    hasRunRef.current = true;
    haptics.success();
    void sound.play('win');

    if (isDaily) recordDailyCompletion();
    const updatedStreak = useStreakStore.getState().current;

    const earned = awardCoins({ difficulty, mistakes, hintsUsed, isDaily });
    setCoinsEarned(earned);

    evaluateAchievements({
      difficulty,
      elapsedMs,
      mistakes,
      hintsUsed,
      isDaily,
      totalCompleted,
      streakCurrent: updatedStreak,
    });

    // Interstitial ad: shows on every 3rd completion, frequency-capped.
    // Silent no-op in Expo Go (AdMob native module not available).
    AdManager.maybeShowInterstitialOnWin();
  }, [
    awardCoins,
    difficulty,
    elapsedMs,
    evaluateAchievements,
    hintsUsed,
    isDaily,
    mistakes,
    recordDailyCompletion,
    totalCompleted,
  ]);

  const isNewBest = bestTimes[difficulty] === elapsedMs;
  const perfect = mistakes === 0 && hintsUsed === 0;

  const playAgain = () => {
    newGame(difficulty);
    navigation.replace('Game');
  };

  const goHome = () => {
    clearGame();
    navigation.popToTop();
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.bg }]}>
      <Confetti burstKey="victory" />
      <MotiView
        from={{ opacity: 0, translateY: 16 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'spring', damping: 14 }}
        style={styles.content}
      >
        <MotiView
          from={{ opacity: 0, scale: 0.4, rotate: '-6deg' }}
          animate={{ opacity: 1, scale: 1, rotate: '0deg' }}
          transition={{ type: 'spring', damping: 9, stiffness: 180, delay: 100 }}
        >
          <ThemedText variant="display" color={theme.success}>
            Solved!
          </ThemedText>
        </MotiView>
        <ThemedText variant="muted">
          {perfect ? 'Flawless run — no mistakes, no hints.' : 'Well played.'}
        </ThemedText>

        <Card style={{ marginTop: spacing.lg, width: '100%' }}>
          <Stat label="Time" value={formatTime(elapsedMs)} highlight={isNewBest} />
          <Stat label="Difficulty" value={difficulty} />
          <Stat label="Mistakes" value={String(mistakes)} />
          <Stat label="Hints used" value={String(hintsUsed)} />
          <View style={styles.statRow}>
            <ThemedText variant="muted">Coins earned</ThemedText>
            <AnimatedNumber
              value={coinsEarned}
              prefix="+"
              suffix=" 🪙"
              weight="700"
              color={theme.success}
            />
          </View>
          {isDaily && (
            <View style={styles.statRow}>
              <ThemedText variant="muted">Daily streak</ThemedText>
              <View style={styles.streakValue}>
                <StreakFlame streak={streakCurrent} size={18} />
                <AnimatedNumber
                  value={streakCurrent}
                  suffix={streakCurrent === 1 ? ' day' : ' days'}
                  weight="700"
                  color={theme.success}
                />
              </View>
            </View>
          )}
          {isNewBest && (
            <ThemedText
              weight="700"
              color={theme.success}
              style={{ marginTop: spacing.sm, textAlign: 'center' }}
            >
              ✨ New best time
            </ThemedText>
          )}
        </Card>

        {!rewardedClaimed && AdManager.rewardedReady() && (
          <Button
            label="🎁 Watch ad for +30 coins"
            variant="secondary"
            onPress={() => {
              const ok = AdManager.showRewarded(() => {
                earnCoins(30);
                setRewardedBonus(30);
                setRewardedClaimed(true);
              });
              if (!ok) setRewardedClaimed(true);
            }}
            style={{ marginTop: spacing.md }}
          />
        )}
        {rewardedBonus > 0 && (
          <ThemedText
            color={theme.success}
            weight="700"
            style={{ textAlign: 'center', marginTop: spacing.sm }}
          >
            +{rewardedBonus} coins added 🪙
          </ThemedText>
        )}

        <View style={styles.buttons}>
          <Button label="Play again" onPress={playAgain} style={{ flex: 1 }} />
          <Button label="Home" variant="secondary" onPress={goHome} style={{ flex: 1 }} />
        </View>
        <Button
          label="Share win"
          variant="ghost"
          onPress={() => {
            void shareViewRef(shareRef);
          }}
          style={{ marginTop: spacing.sm }}
        />
      </MotiView>
      <AdBanner />

      <View style={styles.offscreen} pointerEvents="none">
        <ShareableCard
          ref={shareRef}
          board={solution}
          difficulty={difficulty}
          elapsedMs={elapsedMs}
          mistakes={mistakes}
          hintsUsed={hintsUsed}
          palette={theme}
        />
      </View>
    </SafeAreaView>
  );
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  const theme = useTheme();
  return (
    <View style={styles.statRow}>
      <ThemedText variant="muted">{label}</ThemedText>
      <ThemedText weight="700" color={highlight ? theme.success : theme.text}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.sm, flex: 1, justifyContent: 'center' },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  streakValue: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  buttons: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  offscreen: { position: 'absolute', top: -9999, left: -9999, opacity: 0 },
});
