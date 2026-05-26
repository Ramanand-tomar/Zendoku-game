import { create } from 'zustand';
import { storage, STORAGE_KEYS } from '../utils/storage';
import { Difficulty } from '../services/sudoku';

interface CoinsData {
  balance: number;
}

export interface CoinsState extends CoinsData {
  hydrated: boolean;
  earn: (n: number) => void;
  spend: (n: number) => boolean;
  awardForWin: (args: {
    difficulty: Difficulty;
    mistakes: number;
    hintsUsed: number;
    isDaily: boolean;
  }) => number;
  hydrate: () => Promise<void>;
}

const REWARDS: Record<Difficulty, number> = {
  easy: 5,
  medium: 10,
  hard: 20,
  expert: 40,
};

function persist(data: CoinsData) {
  void storage.set(STORAGE_KEYS.coins, data);
}

export const useCoinsStore = create<CoinsState>((set, get) => ({
  balance: 0,
  hydrated: false,

  earn: (n) => {
    const balance = Math.max(0, get().balance + n);
    set({ balance });
    persist({ balance });
  },

  spend: (n) => {
    const s = get();
    if (s.balance < n) return false;
    const balance = s.balance - n;
    set({ balance });
    persist({ balance });
    return true;
  },

  awardForWin: ({ difficulty, mistakes, hintsUsed, isDaily }) => {
    const base = REWARDS[difficulty];
    const perfectBonus = mistakes === 0 && hintsUsed === 0 ? base : 0;
    const dailyBonus = isDaily ? 15 : 0;
    const total = base + perfectBonus + dailyBonus;
    get().earn(total);
    return total;
  },

  hydrate: async () => {
    const data = await storage.get<CoinsData>(STORAGE_KEYS.coins);
    // First-time players get a small starter grant so they can try the hint feature.
    if (data == null) {
      const starter = { balance: 30 };
      persist(starter);
      set({ balance: starter.balance, hydrated: true });
      return;
    }
    set({ balance: data.balance ?? 0, hydrated: true });
  },
}));
