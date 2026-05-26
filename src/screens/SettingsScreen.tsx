import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/ui/Card';
import { ThemedText } from '../components/ui/ThemedText';
import { Button } from '../components/ui/Button';
import { radius, spacing, useTheme } from '../theme';
import { useSettingsStore } from '../store/settingsStore';
import { usePurchasesStore } from '../store/purchasesStore';
import { AdBanner } from '../components/ads/AdBanner';
import { palettes, ThemeId } from '../theme/palettes';
import { Difficulty } from '../services/sudoku';

const THEMES: ThemeId[] = ['light', 'dark', 'calmBlue', 'warmBeige'];
const DIFFS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

export function SettingsScreen() {
  const theme = useTheme();
  const settings = useSettingsStore();
  const removeAds = usePurchasesStore((s) => s.removeAds);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText variant="display">Settings</ThemedText>

        <Card style={{ marginTop: spacing.md }}>
          <Row
            label="Sound effects"
            right={
              <Switch value={settings.soundEnabled} onValueChange={settings.setSound} />
            }
          />
          <Row
            label="Vibration"
            right={
              <Switch value={settings.vibrationEnabled} onValueChange={settings.setVibration} />
            }
          />
          <Row
            label="Reduced motion"
            right={
              <Switch value={settings.reducedMotion} onValueChange={settings.setReducedMotion} />
            }
          />
        </Card>

        <ThemedText variant="caption" style={{ marginTop: spacing.lg }}>
          Theme
        </ThemedText>
        <View style={styles.themeRow}>
          {THEMES.map((id) => {
            const p = palettes[id];
            const active = settings.themeId === id;
            return (
              <Pressable
                key={id}
                onPress={() => settings.setTheme(id)}
                style={[
                  styles.swatch,
                  {
                    backgroundColor: p.surface,
                    borderColor: active ? theme.accent : theme.gridLine,
                    borderWidth: active ? 2 : 1,
                  },
                ]}
              >
                <View style={[styles.dot, { backgroundColor: p.accent }]} />
                <ThemedText style={{ marginTop: spacing.xs, fontSize: 12 }}>{p.name}</ThemedText>
              </Pressable>
            );
          })}
        </View>

        <ThemedText variant="caption" style={{ marginTop: spacing.lg }}>
          Default difficulty
        </ThemedText>
        <View style={styles.themeRow}>
          {DIFFS.map((d) => {
            const active = settings.defaultDifficulty === d;
            return (
              <Pressable
                key={d}
                onPress={() => settings.setDefaultDifficulty(d)}
                style={[
                  styles.diffPill,
                  {
                    backgroundColor: active ? theme.accent : theme.surface,
                    borderColor: theme.gridLine,
                  },
                ]}
              >
                <ThemedText
                  color={active ? '#FFFFFF' : theme.text}
                  weight="600"
                  style={{ textTransform: 'capitalize' }}
                >
                  {d}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>

        <ThemedText variant="caption" style={{ marginTop: spacing.lg }}>
          Help
        </ThemedText>
        <Card style={{ marginTop: spacing.sm }}>
          <Button
            label="Replay intro tour"
            variant="ghost"
            onPress={() => {
              Alert.alert(
                'Replay intro?',
                'The 3-step welcome tour will show next time you open the app.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Replay',
                    onPress: () => settings.resetOnboarding(),
                  },
                ],
              );
            }}
          />
        </Card>

        <ThemedText variant="caption" style={{ marginTop: spacing.lg }}>
          Support
        </ThemedText>
        <Card style={{ marginTop: spacing.sm }} accent={theme.accent}>
          <ThemedText weight="700" style={{ fontSize: 16 }}>
            Remove ads
          </ThemedText>
          <ThemedText variant="muted" style={{ marginTop: 4 }}>
            {removeAds
              ? 'Ads are off. Thank you for supporting ZenDoku!'
              : 'Hide all banners and interstitials with a one-time purchase.'}
          </ThemedText>
          <View style={{ marginTop: spacing.md }}>
            <Button
              label={removeAds ? 'Already purchased' : 'Coming soon'}
              variant="secondary"
              disabled
              onPress={() => undefined}
            />
          </View>
        </Card>

        <ThemedText variant="muted" style={{ marginTop: spacing.xl, textAlign: 'center' }}>
          ZenDoku · v0.1.0 · made with care
        </ThemedText>
      </ScrollView>
      <AdBanner />
    </SafeAreaView>
  );
}

function Row({ label, right }: { label: string; right: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <ThemedText>{label}</ThemedText>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.sm },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  themeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  swatch: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: { width: 32, height: 32, borderRadius: 16 },
  diffPill: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});
