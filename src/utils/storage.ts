import AsyncStorage from '@react-native-async-storage/async-storage';

// Thin async key-value wrapper. We can swap to MMKV (sync) when we move to a
// dev build for AdMob — the API surface stays the same so callers don't change.
export const storage = {
  async get<T = unknown>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw == null ? null : (JSON.parse(raw) as T);
    } catch {
      return null;
    }
  },
  async set<T = unknown>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch {
      // swallow — non-fatal
    }
  },
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // swallow
    }
  },
};

export const STORAGE_KEYS = {
  settings: 'settings.v1',
  game: 'game.current.v1',
  stats: 'stats.v1',
  streak: 'streak.v1',
  daily: 'daily.v1',
  coins: 'coins.v1',
  achievements: 'achievements.v1',
  purchases: 'purchases.v1',
} as const;
