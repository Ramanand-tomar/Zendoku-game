import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/theme';
import { useSettingsStore } from './src/store/settingsStore';
import { useGameStore } from './src/store/gameStore';
import { useStatsStore } from './src/store/statsStore';
import { useCoinsStore } from './src/store/coinsStore';
import { useStreakStore } from './src/store/streakStore';
import { useAchievementsStore } from './src/store/achievementsStore';
import { usePurchasesStore } from './src/store/purchasesStore';
import { AdManager } from './src/services/ads/AdManager';
import { RootNavigator } from './src/navigation/RootNavigator';
import { SplashScreen } from './src/screens/SplashScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { sound } from './src/services/audio/SoundManager';
import { AchievementToast } from './src/components/ui/AchievementToast';
import { ErrorBoundary } from './src/components/ui/ErrorBoundary';

function AppShell() {
  const theme = useTheme();
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const hydrateGame = useGameStore((s) => s.hydrate);
  const hydrateStats = useStatsStore((s) => s.hydrate);
  const hydrateCoins = useCoinsStore((s) => s.hydrate);
  const hydrateStreak = useStreakStore((s) => s.hydrate);
  const hydrateAchievements = useAchievementsStore((s) => s.hydrate);
  const hydratePurchases = usePurchasesStore((s) => s.hydrate);

  const settingsReady = useSettingsStore((s) => s.hydrated);
  const gameReady = useGameStore((s) => s.hydrated);
  const statsReady = useStatsStore((s) => s.hydrated);
  const coinsReady = useCoinsStore((s) => s.hydrated);
  const streakReady = useStreakStore((s) => s.hydrated);
  const achievementsReady = useAchievementsStore((s) => s.hydrated);
  const purchasesReady = usePurchasesStore((s) => s.hydrated);

  const [bootDone, setBootDone] = useState(false);

  useEffect(() => {
    void (async () => {
      await Promise.all([
        hydrateSettings(),
        hydrateGame(),
        hydrateStats(),
        hydrateCoins(),
        hydrateStreak(),
        hydrateAchievements(),
        hydratePurchases(),
      ]);
      void sound.preload();
      void AdManager.init();
      setBootDone(true);
    })();
  }, [
    hydrateSettings,
    hydrateGame,
    hydrateStats,
    hydrateCoins,
    hydrateStreak,
    hydrateAchievements,
    hydratePurchases,
  ]);

  const ready =
    bootDone &&
    settingsReady &&
    gameReady &&
    statsReady &&
    coinsReady &&
    streakReady &&
    achievementsReady &&
    purchasesReady;
  const onboardingComplete = useSettingsStore((s) => s.onboardingComplete);

  let content: React.ReactNode;
  if (!ready) content = <SplashScreen />;
  else if (!onboardingComplete) content = <OnboardingScreen />;
  else content = <RootNavigator />;

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style={theme.id === 'dark' ? 'light' : 'dark'} />
      {content}
      <AchievementToast />
    </View>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <ThemeProvider>
            <AppShell />
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
