import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Grid } from '../components/sudoku/Grid';
import { NumberPad } from '../components/sudoku/NumberPad';
import { ActionBar } from '../components/sudoku/ActionBar';
import { GameHeader } from '../components/sudoku/GameHeader';
import { ThemedText } from '../components/ui/ThemedText';
import { Button } from '../components/ui/Button';
import { AdBanner } from '../components/ads/AdBanner';
import { MistakeForgiveModal } from '../components/sudoku/MistakeForgiveModal';
import { spacing, useTheme } from '../theme';
import { useGameStore } from '../store/gameStore';
import { useStatsStore } from '../store/statsStore';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

export function GameScreen({ navigation }: Props) {
  const theme = useTheme();
  const isComplete = useGameStore((s) => s.isComplete);
  const isPaused = useGameStore((s) => s.isPaused);
  const resume = useGameStore((s) => s.resume);
  const difficulty = useGameStore((s) => s.difficulty);
  const elapsedMs = useGameStore((s) => s.elapsedMs);
  const mistakes = useGameStore((s) => s.mistakes);
  const hintsUsed = useGameStore((s) => s.hintsUsed);
  const recordCompletion = useStatsStore((s) => s.recordCompletion);

  useEffect(() => {
    if (isComplete) {
      recordCompletion({ difficulty, elapsedMs, hintsUsed, mistakes });
      navigation.replace('Victory');
    }
  }, [isComplete, difficulty, elapsedMs, hintsUsed, mistakes, recordCompletion, navigation]);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.bg }]}>
      <GameHeader />
      <View style={styles.gridWrap}>
        <Grid />
        {isPaused && (
          <View style={[styles.pausedOverlay, { backgroundColor: theme.surface + 'EE' }]}>
            <ThemedText variant="title">Paused</ThemedText>
            <ThemedText variant="muted" style={{ marginVertical: spacing.md }}>
              Take a breath. We'll wait.
            </ThemedText>
            <Button label="Resume" onPress={resume} />
          </View>
        )}
      </View>
      <View style={styles.actions}>
        <ActionBar />
      </View>
      <View style={styles.pad}>
        <NumberPad />
      </View>
      <AdBanner />
      <MistakeForgiveModal />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'space-between' },
  gridWrap: { alignItems: 'center', justifyContent: 'center', position: 'relative' },
  pausedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actions: { marginVertical: spacing.md },
  pad: { paddingBottom: spacing.lg },
});
