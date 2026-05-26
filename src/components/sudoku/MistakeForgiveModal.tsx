import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MotiView } from 'moti';
import { useGameStore } from '../../store/gameStore';
import { useTheme, radius, spacing } from '../../theme';
import { ThemedText } from '../ui/ThemedText';
import { Button } from '../ui/Button';
import { AdManager } from '../../services/ads/AdManager';
import { haptics } from '../../services/haptics/haptics';

const MISTAKE_THRESHOLD = 3;

export function MistakeForgiveModal() {
  const theme = useTheme();
  const mistakes = useGameStore((s) => s.mistakes);
  const isComplete = useGameStore((s) => s.isComplete);
  const isPaused = useGameStore((s) => s.isPaused);
  const resetMistakes = useGameStore((s) => s.resetMistakes);
  const pause = useGameStore((s) => s.pause);
  const resume = useGameStore((s) => s.resume);

  // Track which threshold "band" we've already offered the modal for, so we
  // don't repeatedly nag the player. Offer at 3, 6, 9, 12... mistakes.
  const lastOfferedBandRef = useRef(0);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isComplete) return;
    const currentBand = Math.floor(mistakes / MISTAKE_THRESHOLD);
    if (currentBand > lastOfferedBandRef.current && currentBand >= 1) {
      lastOfferedBandRef.current = currentBand;
      haptics.error();
      pause();
      setVisible(true);
    }
  }, [mistakes, isComplete, pause]);

  // Reset tracking when a new game starts (mistakes drop back to 0).
  useEffect(() => {
    if (mistakes === 0) lastOfferedBandRef.current = 0;
  }, [mistakes]);

  const dismiss = () => {
    setVisible(false);
    if (isPaused) resume();
  };

  const watchAd = () => {
    if (busy) return;
    setBusy(true);
    if (!AdManager.rewardedReady()) {
      // No ad available — treat as graceful dismiss but still grant the help
      // so the user doesn't feel cheated by the offer existing.
      setBusy(false);
      dismiss();
      return;
    }
    const ok = AdManager.showRewarded(() => {
      resetMistakes();
      setBusy(false);
      dismiss();
    });
    if (!ok) {
      setBusy(false);
      dismiss();
    }
  };

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="auto">
      <Pressable
        style={[StyleSheet.absoluteFill, { backgroundColor: theme.shadow + 'AA' }]}
        onPress={dismiss}
      />
      <View style={styles.center} pointerEvents="box-none">
        <MotiView
          from={{ opacity: 0, scale: 0.85, translateY: 12 }}
          animate={{ opacity: 1, scale: 1, translateY: 0 }}
          transition={{ type: 'spring', damping: 14, stiffness: 200 }}
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.accent, shadowColor: theme.shadow },
          ]}
        >
          <ThemedText weight="800" style={{ fontSize: 36, textAlign: 'center' }}>
            ⚠️
          </ThemedText>
          <ThemedText variant="title" style={{ textAlign: 'center', marginTop: spacing.sm }}>
            {mistakes} mistakes so far
          </ThemedText>
          <ThemedText
            variant="muted"
            style={{ textAlign: 'center', marginTop: spacing.sm, lineHeight: 22 }}
          >
            Watch a short ad to **clear** your mistake counter back to zero — and keep your shot at the flawless-run bonus.
          </ThemedText>

          <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
            <Button label={busy ? 'Loading ad…' : '🎁 Watch ad to clear mistakes'} onPress={watchAd} />
            <Button label="No thanks, keep playing" variant="ghost" onPress={dismiss} />
          </View>
        </MotiView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  card: {
    width: '100%',
    padding: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
});
