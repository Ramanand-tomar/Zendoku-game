import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MotiView } from 'moti';
import { useStreakStore } from '../../store/streakStore';
import { useTheme, radius, spacing } from '../../theme';
import { ThemedText } from '../ui/ThemedText';
import { Button } from '../ui/Button';
import { StreakFlame } from '../celebrate/StreakFlame';
import { AdManager } from '../../services/ads/AdManager';
import { haptics } from '../../services/haptics/haptics';

/**
 * Mounted inside DailyChallengeScreen. Detects when the user has a non-zero
 * streak but missed yesterday, then offers a rewarded ad to restore it.
 * Shown once per break (tracked via lastProtectionOfferedFor).
 */
export function StreakProtectionModal() {
  const theme = useTheme();
  const canOffer = useStreakStore((s) => s.canOfferStreakRestore());
  const streak = useStreakStore((s) => s.current);
  const restore = useStreakStore((s) => s.restoreStreak);
  const markOffered = useStreakStore((s) => s.markProtectionOffered);

  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (canOffer && !visible) {
      haptics.error();
      setVisible(true);
    }
  }, [canOffer, visible]);

  const dismiss = () => {
    markOffered();
    setVisible(false);
  };

  const watchAd = () => {
    if (busy) return;
    setBusy(true);
    if (!AdManager.rewardedReady()) {
      // No ad ready — for fairness, restore once anyway and move on. Users hate
      // being teased with a button that doesn't work.
      restore();
      setBusy(false);
      setVisible(false);
      return;
    }
    const ok = AdManager.showRewarded(() => {
      restore();
      setBusy(false);
      setVisible(false);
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
          <View style={{ alignItems: 'center' }}>
            <StreakFlame streak={streak} size={56} />
          </View>
          <ThemedText
            variant="title"
            style={{ textAlign: 'center', marginTop: spacing.md }}
          >
            Your {streak}-day streak ended yesterday
          </ThemedText>
          <ThemedText
            variant="muted"
            style={{ textAlign: 'center', marginTop: spacing.sm, lineHeight: 22 }}
          >
            Don't let it slip away. Watch a short ad to restore your streak — then play today's daily to keep it going.
          </ThemedText>
          <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
            <Button label={busy ? 'Loading ad…' : '🛡️ Watch ad to restore'} onPress={watchAd} />
            <Button label="Let it go" variant="ghost" onPress={dismiss} />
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
