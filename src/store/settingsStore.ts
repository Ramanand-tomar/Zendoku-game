import { create } from 'zustand';
import { ThemeId } from '../theme/palettes';
import { storage, STORAGE_KEYS } from '../utils/storage';
import { Difficulty } from '../services/sudoku';

export interface SettingsState {
  themeId: ThemeId;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  reducedMotion: boolean;
  defaultDifficulty: Difficulty;
  ambience: 'off' | 'rain' | 'cafe' | 'forest' | 'lofi';
  onboardingComplete: boolean;
  hydrated: boolean;
  setTheme: (id: ThemeId) => void;
  setSound: (v: boolean) => void;
  setVibration: (v: boolean) => void;
  setReducedMotion: (v: boolean) => void;
  setDefaultDifficulty: (d: Difficulty) => void;
  setAmbience: (a: SettingsState['ambience']) => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  hydrate: () => Promise<void>;
}

const defaults = {
  themeId: 'warmBeige' as ThemeId,
  soundEnabled: true,
  vibrationEnabled: true,
  reducedMotion: false,
  defaultDifficulty: 'easy' as Difficulty,
  ambience: 'off' as SettingsState['ambience'],
  onboardingComplete: false,
};

async function persist(partial: Partial<SettingsState>) {
  const current = await storage.get<Record<string, unknown>>(STORAGE_KEYS.settings);
  await storage.set(STORAGE_KEYS.settings, { ...(current ?? {}), ...partial });
}

export const useSettingsStore = create<SettingsState>((set) => ({
  ...defaults,
  hydrated: false,
  setTheme: (themeId) => {
    set({ themeId });
    void persist({ themeId });
  },
  setSound: (soundEnabled) => {
    set({ soundEnabled });
    void persist({ soundEnabled });
  },
  setVibration: (vibrationEnabled) => {
    set({ vibrationEnabled });
    void persist({ vibrationEnabled });
  },
  setReducedMotion: (reducedMotion) => {
    set({ reducedMotion });
    void persist({ reducedMotion });
  },
  setDefaultDifficulty: (defaultDifficulty) => {
    set({ defaultDifficulty });
    void persist({ defaultDifficulty });
  },
  setAmbience: (ambience) => {
    set({ ambience });
    void persist({ ambience });
  },
  completeOnboarding: () => {
    set({ onboardingComplete: true });
    void persist({ onboardingComplete: true });
  },
  resetOnboarding: () => {
    set({ onboardingComplete: false });
    void persist({ onboardingComplete: false });
  },
  hydrate: async () => {
    const data = await storage.get<Partial<SettingsState>>(STORAGE_KEYS.settings);
    set({ ...defaults, ...(data ?? {}), hydrated: true });
  },
}));
