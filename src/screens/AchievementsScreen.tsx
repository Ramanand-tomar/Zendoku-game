import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MotiView } from 'moti';
import { Card } from '../components/ui/Card';
import { ThemedText } from '../components/ui/ThemedText';
import { radius, spacing, useTheme } from '../theme';
import { useAchievementsStore } from '../store/achievementsStore';
import { ACHIEVEMENTS, AchievementDef } from '../services/achievements/definitions';

function formatDate(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function AchievementsScreen() {
  const theme = useTheme();
  const unlocked = useAchievementsStore((s) => s.unlocked);

  const sorted = useMemo(() => {
    const us: AchievementDef[] = [];
    const ls: AchievementDef[] = [];
    for (const def of ACHIEVEMENTS) {
      if (unlocked[def.id]) us.push(def);
      else ls.push(def);
    }
    // Unlocked: most recent first
    us.sort((a, b) => unlocked[b.id] - unlocked[a.id]);
    return [...us, ...ls];
  }, [unlocked]);

  const unlockedCount = Object.keys(unlocked).length;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText variant="display">Achievements</ThemedText>
        <ThemedText variant="muted">
          {unlockedCount} of {ACHIEVEMENTS.length} unlocked
        </ThemedText>

        <View style={[styles.progressTrack, { backgroundColor: theme.surfaceAlt }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%`,
                backgroundColor: theme.accent,
              },
            ]}
          />
        </View>

        <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
          {sorted.map((def, i) => {
            const at = unlocked[def.id];
            const isUnlocked = !!at;
            return (
              <MotiView
                key={def.id}
                from={{ opacity: 0, translateY: 8 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ delay: 30 + i * 18 }}
              >
                <Card accent={isUnlocked ? theme.accent : undefined}>
                  <View style={styles.row}>
                    <View style={[
                      styles.badge,
                      { backgroundColor: isUnlocked ? theme.accent : theme.surfaceAlt },
                    ]}>
                      <ThemedText
                        weight="800"
                        color={isUnlocked ? '#FFFFFF' : theme.textMuted}
                        style={{ fontSize: 18 }}
                      >
                        {isUnlocked ? '★' : '✦'}
                      </ThemedText>
                    </View>
                    <View style={{ flex: 1 }}>
                      <ThemedText
                        weight="700"
                        color={isUnlocked ? theme.text : theme.textMuted}
                      >
                        {def.title}
                      </ThemedText>
                      <ThemedText variant="muted" style={{ marginTop: 2 }}>
                        {def.description}
                      </ThemedText>
                      {isUnlocked && (
                        <ThemedText
                          variant="caption"
                          color={theme.accent}
                          style={{ marginTop: 4 }}
                        >
                          Unlocked {formatDate(at)}
                        </ThemedText>
                      )}
                    </View>
                  </View>
                </Card>
              </MotiView>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: spacing.lg },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: spacing.sm,
  },
  progressFill: { height: '100%', borderRadius: 4 },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  badge: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
