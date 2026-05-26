import React from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import {
  HINT_COIN_COST,
  UNDOS_PER_REWARDED_AD,
  useGameStore,
} from '../../store/gameStore';
import { useCoinsStore } from '../../store/coinsStore';
import { radius, spacing, useTheme } from '../../theme';
import { ThemedText } from '../ui/ThemedText';
import { haptics } from '../../services/haptics/haptics';
import { AdManager } from '../../services/ads/AdManager';

interface ActionProps {
  label: string;
  badge?: string | number;
  onPress: () => void;
  disabled?: boolean;
  active?: boolean;
  accent?: boolean;
}

function Action({ label, badge, onPress, disabled, active, accent }: ActionProps) {
  const theme = useTheme();
  const bg = accent ? theme.accent : active ? theme.accentSoft : theme.surface;
  const labelColor = accent ? '#FFFFFF' : active ? theme.accent : theme.text;
  const badgeColor = accent ? '#FFFFFFCC' : theme.textMuted;
  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.action,
        {
          backgroundColor: bg,
          borderColor: accent ? theme.accent : theme.gridLine,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
      ]}
    >
      <ThemedText color={labelColor} weight="600" style={styles.label}>
        {label}
      </ThemedText>
      {badge != null && (
        <ThemedText color={badgeColor} style={styles.badge}>
          {String(badge)}
        </ThemedText>
      )}
    </Pressable>
  );
}

export function ActionBar() {
  const undo = useGameStore((s) => s.undo);
  const grantUndos = useGameStore((s) => s.grantUndos);
  const erase = useGameStore((s) => s.erase);
  const useHint = useGameStore((s) => s.useHint);
  const toggleNotesMode = useGameStore((s) => s.toggleNotesMode);
  const notesMode = useGameStore((s) => s.notesMode);
  const historyLen = useGameStore((s) => s.history.length);
  const undosRemaining = useGameStore((s) => s.undosRemaining);
  const balance = useCoinsStore((s) => s.balance);
  const canAffordHint = balance >= HINT_COIN_COST;

  const outOfUndos = undosRemaining <= 0 && historyLen > 0;

  const handleUndoOrAd = () => {
    if (outOfUndos) {
      // Out of free undos — offer rewarded video for more
      if (!AdManager.rewardedReady()) {
        Alert.alert(
          'Out of undos',
          `You've used your ${3} free undos for this puzzle. A rewarded ad isn't ready right now — try again in a few seconds.`,
        );
        return;
      }
      Alert.alert(
        'Out of undos',
        `Watch a short ad to earn ${UNDOS_PER_REWARDED_AD} more undos.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Watch ad',
            onPress: () => {
              const ok = AdManager.showRewarded(() => {
                grantUndos(UNDOS_PER_REWARDED_AD);
              });
              if (!ok) {
                Alert.alert('Could not load ad', 'Please try again in a moment.');
              }
            },
          },
        ],
      );
      return;
    }
    undo();
  };

  return (
    <View style={styles.row}>
      {outOfUndos ? (
        <Action
          label="🎁 Watch ad"
          badge={`+${UNDOS_PER_REWARDED_AD} undos`}
          onPress={handleUndoOrAd}
          accent
        />
      ) : (
        <Action
          label="Undo"
          badge={historyLen === 0 ? undefined : `${undosRemaining} left`}
          onPress={handleUndoOrAd}
          disabled={historyLen === 0}
        />
      )}
      <Action label="Erase" onPress={erase} />
      <Action
        label="Notes"
        onPress={toggleNotesMode}
        active={notesMode}
        badge={notesMode ? 'ON' : 'OFF'}
      />
      <Action
        label="Hint"
        onPress={useHint}
        disabled={!canAffordHint}
        badge={`${HINT_COIN_COST}🪙`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  action: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: { fontSize: 14 },
  badge: { fontSize: 10, marginTop: 2 },
});
