import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ThemedText } from './ThemedText';
import { Button } from './Button';
import { palettes } from '../../theme/palettes';
import { spacing, radius } from '../../theme';
import { storage } from '../../utils/storage';

interface State {
  hasError: boolean;
  error: Error | null;
  info: string | null;
}

interface Props {
  children: React.ReactNode;
}

// Class component because that's what error boundaries require.
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false, error: null, info: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, info: null };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    // In production, send to a crash reporter (Sentry / Bugsnag) here.
    // For now, log to console (stripped in release builds) so the dev sees it.
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.error('ErrorBoundary caught', error, info.componentStack);
    }
    this.setState({ info: info.componentStack ?? null });
  }

  private reset = () => {
    this.setState({ hasError: false, error: null, info: null });
  };

  private clearAllData = async () => {
    // Last-resort recovery: clear app state so corrupted persistence can't
    // immediately re-crash the boundary on remount.
    await Promise.all([
      storage.remove('settings.v1'),
      storage.remove('game.current.v1'),
      storage.remove('stats.v1'),
      storage.remove('streak.v1'),
      storage.remove('daily.v1'),
      storage.remove('coins.v1'),
      storage.remove('achievements.v1'),
      storage.remove('purchases.v1'),
    ]);
    this.reset();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    // Use a hard-coded palette so this screen renders even if ThemeProvider
    // is itself the source of the crash.
    const p = palettes.warmBeige;

    return (
      <View style={[styles.root, { backgroundColor: p.bg }]}>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText weight="800" style={{ fontSize: 56, textAlign: 'center' }}>
            🧘
          </ThemedText>
          <ThemedText
            variant="title"
            color={p.text}
            style={{ textAlign: 'center', marginTop: spacing.md }}
          >
            Something went wrong
          </ThemedText>
          <ThemedText
            variant="muted"
            color={p.textMuted}
            style={{ textAlign: 'center', marginTop: spacing.sm, lineHeight: 22 }}
          >
            The app hit an unexpected error. Your progress is saved. Try resuming below — if that doesn't work, clearing data will fix it (your stats will reset).
          </ThemedText>

          {__DEV__ && this.state.error && (
            <View style={[styles.debug, { backgroundColor: p.surfaceAlt, borderColor: p.gridLine }]}>
              <ThemedText
                color={p.text}
                weight="700"
                style={{ fontSize: 12, marginBottom: 4 }}
              >
                {this.state.error.name}: {this.state.error.message}
              </ThemedText>
              <ThemedText color={p.textMuted} style={{ fontSize: 10, lineHeight: 14 }}>
                {this.state.info?.slice(0, 800) ?? '(no stack)'}
              </ThemedText>
            </View>
          )}

          <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
            <Button label="Try again" onPress={this.reset} />
            <Button label="Clear data and restart" variant="ghost" onPress={this.clearAllData} />
          </View>
        </ScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: spacing.xl, paddingTop: 80 },
  debug: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
});
