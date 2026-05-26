import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MotiView } from 'moti';
import { ThemedText } from '../components/ui/ThemedText';
import { Button } from '../components/ui/Button';
import { radius, spacing, useTheme } from '../theme';
import { useSettingsStore } from '../store/settingsStore';

interface Step {
  title: string;
  body: string;
  emoji: string;
}

const STEPS: Step[] = [
  {
    title: 'Welcome to ZenDoku',
    body: 'A calm offline Sudoku. No login, no internet, no clutter — just the puzzle and you.',
    emoji: '🧘',
  },
  {
    title: 'Play your way',
    body: 'Tap a cell, then a number. Use Notes to pencil in candidates. Hints cost coins — spend wisely.',
    emoji: '✏️',
  },
  {
    title: 'Streaks & rewards',
    body: 'Solve the daily challenge to build a streak. Win coins for every puzzle. Unlock 20 achievements as you grow.',
    emoji: '🔥',
  },
];

export function OnboardingScreen() {
  const theme = useTheme();
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);
  const [step, setStep] = useState(0);

  const isLast = step === STEPS.length - 1;
  const next = () => {
    if (isLast) completeOnboarding();
    else setStep((s) => s + 1);
  };

  const current = STEPS[step];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.bg }]}>
      <View style={styles.topRow}>
        <ThemedText variant="caption" color={theme.textMuted}>
          {step + 1} / {STEPS.length}
        </ThemedText>
        {!isLast && (
          <Pressable onPress={completeOnboarding} hitSlop={12}>
            <ThemedText color={theme.textMuted}>Skip</ThemedText>
          </Pressable>
        )}
      </View>

      <View style={styles.body}>
        <MotiView
          key={step}
          from={{ opacity: 0, translateY: 18 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'spring', damping: 14 }}
          style={styles.card}
        >
          <ThemedText style={{ fontSize: 72, textAlign: 'center' }}>{current.emoji}</ThemedText>
          <ThemedText
            variant="display"
            color={theme.text}
            style={{ marginTop: spacing.md, textAlign: 'center' }}
          >
            {current.title}
          </ThemedText>
          <ThemedText
            variant="muted"
            style={{ marginTop: spacing.sm, textAlign: 'center', lineHeight: 22 }}
          >
            {current.body}
          </ThemedText>
        </MotiView>
      </View>

      <View style={styles.dots}>
        {STEPS.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: i === step ? theme.accent : theme.surfaceAlt,
                width: i === step ? 28 : 8,
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.footer}>
        <Button label={isLast ? "Let's go" : 'Next'} onPress={next} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: spacing.lg },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  body: { flex: 1, justifyContent: 'center' },
  card: { paddingHorizontal: spacing.md },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  dot: { height: 8, borderRadius: radius.pill },
  footer: { paddingBottom: spacing.lg },
});
