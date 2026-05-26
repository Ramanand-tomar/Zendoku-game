import { create } from 'zustand';
import { storage, STORAGE_KEYS } from '../utils/storage';
import { ACHIEVEMENTS, AchievementContext, AchievementDef } from '../services/achievements/definitions';

interface AchievementsData {
  unlocked: Record<string, number>; // id -> unlock timestamp
}

export interface AchievementsState extends AchievementsData {
  hydrated: boolean;
  recentUnlocks: AchievementDef[]; // queue for toasts, drained by UI
  evaluate: (ctx: AchievementContext) => AchievementDef[];
  consumeRecent: () => void;
  hydrate: () => Promise<void>;
}

const defaults: AchievementsData = { unlocked: {} };

function persist(data: AchievementsData) {
  void storage.set(STORAGE_KEYS.achievements, data);
}

export const useAchievementsStore = create<AchievementsState>((set, get) => ({
  ...defaults,
  hydrated: false,
  recentUnlocks: [],

  evaluate: (ctx) => {
    const s = get();
    const newlyUnlocked: AchievementDef[] = [];
    const next = { ...s.unlocked };
    const now = Date.now();
    for (const def of ACHIEVEMENTS) {
      if (next[def.id]) continue;
      if (def.check(ctx)) {
        next[def.id] = now;
        newlyUnlocked.push(def);
      }
    }
    if (newlyUnlocked.length > 0) {
      const data = { unlocked: next };
      set({ ...data, recentUnlocks: [...s.recentUnlocks, ...newlyUnlocked] });
      persist(data);
    }
    return newlyUnlocked;
  },

  consumeRecent: () => set({ recentUnlocks: [] }),

  hydrate: async () => {
    const data = await storage.get<AchievementsData>(STORAGE_KEYS.achievements);
    set({ ...defaults, ...(data ?? {}), hydrated: true });
  },
}));
