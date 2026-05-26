import { create } from 'zustand';
import { storage, STORAGE_KEYS } from '../utils/storage';
import { todayDateString } from '../services/sudoku';

interface StreakData {
  current: number;
  longest: number;
  lastCompletedDate: string | null;
  completedDates: string[]; // last 60 days kept
  // ISO date string of the most recent broken-streak we offered to restore.
  // Used to ensure we only offer once per break.
  lastProtectionOfferedFor: string | null;
}

export interface StreakState extends StreakData {
  hydrated: boolean;
  recordDailyCompletion: (date?: string) => void;
  /** True when streak is non-zero, was broken (lastCompletedDate < yesterday),
   *  and we haven't yet offered to restore for this particular break. */
  canOfferStreakRestore: (today?: string) => boolean;
  /** Restore the streak: act as if user completed yesterday's daily. */
  restoreStreak: (today?: string) => void;
  /** Mark today's offer as shown so we don't ask again. */
  markProtectionOffered: (today?: string) => void;
  hydrate: () => Promise<void>;
}

const defaults: StreakData = {
  current: 0,
  longest: 0,
  lastCompletedDate: null,
  completedDates: [],
  lastProtectionOfferedFor: null,
};

function persist(data: StreakData) {
  void storage.set(STORAGE_KEYS.streak, data);
}

function yesterdayString(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const useStreakStore = create<StreakState>((set, get) => ({
  ...defaults,
  hydrated: false,

  recordDailyCompletion: (date) => {
    const today = date ?? todayDateString();
    const s = get();
    if (s.lastCompletedDate === today) return; // already counted

    const isConsecutive = s.lastCompletedDate === yesterdayString(today);
    const current = isConsecutive ? s.current + 1 : 1;
    const longest = Math.max(current, s.longest);
    const completedDates = [...s.completedDates.filter((d) => d !== today), today].slice(-60);

    const next: StreakData = {
      current,
      longest,
      lastCompletedDate: today,
      completedDates,
      lastProtectionOfferedFor: s.lastProtectionOfferedFor,
    };
    set(next);
    persist(next);
  },

  canOfferStreakRestore: (todayParam) => {
    const today = todayParam ?? todayDateString();
    const s = get();
    // Must have had a streak going
    if (s.current === 0 || s.lastCompletedDate == null) return false;
    // Already completed today — no break to restore
    if (s.lastCompletedDate === today) return false;
    // Yesterday case — still on streak, no break yet
    if (s.lastCompletedDate === yesterdayString(today)) return false;
    // Already offered for this break
    if (s.lastProtectionOfferedFor === today) return false;
    return true;
  },

  restoreStreak: (todayParam) => {
    const today = todayParam ?? todayDateString();
    const s = get();
    if (s.current === 0) return;
    const next: StreakData = {
      ...s,
      lastCompletedDate: yesterdayString(today),
      lastProtectionOfferedFor: today,
    };
    set(next);
    persist(next);
  },

  markProtectionOffered: (todayParam) => {
    const today = todayParam ?? todayDateString();
    const s = get();
    const next: StreakData = { ...s, lastProtectionOfferedFor: today };
    set(next);
    persist(next);
  },

  hydrate: async () => {
    const data = await storage.get<StreakData>(STORAGE_KEYS.streak);
    set({ ...defaults, ...(data ?? {}), hydrated: true });
  },
}));
