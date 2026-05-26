import { create } from 'zustand';
import { Difficulty } from '../services/sudoku';
import { storage, STORAGE_KEYS } from '../utils/storage';

export interface Stats {
  played: number;
  completed: number;
  totalHints: number;
  totalMistakes: number;
  bestTimes: Partial<Record<Difficulty, number>>; // ms
  countsByDifficulty: Partial<Record<Difficulty, { played: number; completed: number }>>;
}

export interface StatsState extends Stats {
  hydrated: boolean;
  recordStart: (d: Difficulty) => void;
  recordCompletion: (args: {
    difficulty: Difficulty;
    elapsedMs: number;
    hintsUsed: number;
    mistakes: number;
  }) => void;
  hydrate: () => Promise<void>;
  reset: () => void;
}

const defaults: Stats = {
  played: 0,
  completed: 0,
  totalHints: 0,
  totalMistakes: 0,
  bestTimes: {},
  countsByDifficulty: {},
};

function persist(s: Stats) {
  void storage.set(STORAGE_KEYS.stats, s);
}

export const useStatsStore = create<StatsState>((set, get) => ({
  ...defaults,
  hydrated: false,

  recordStart: (d) => {
    const s = get();
    const dCount = s.countsByDifficulty[d] ?? { played: 0, completed: 0 };
    const next: Stats = {
      ...s,
      played: s.played + 1,
      countsByDifficulty: {
        ...s.countsByDifficulty,
        [d]: { ...dCount, played: dCount.played + 1 },
      },
    };
    set(next);
    persist(next);
  },

  recordCompletion: ({ difficulty, elapsedMs, hintsUsed, mistakes }) => {
    const s = get();
    const dCount = s.countsByDifficulty[difficulty] ?? { played: 0, completed: 0 };
    const prevBest = s.bestTimes[difficulty];
    const bestTimes = { ...s.bestTimes };
    if (prevBest == null || elapsedMs < prevBest) bestTimes[difficulty] = elapsedMs;
    const next: Stats = {
      ...s,
      completed: s.completed + 1,
      totalHints: s.totalHints + hintsUsed,
      totalMistakes: s.totalMistakes + mistakes,
      bestTimes,
      countsByDifficulty: {
        ...s.countsByDifficulty,
        [difficulty]: { ...dCount, completed: dCount.completed + 1 },
      },
    };
    set(next);
    persist(next);
  },

  hydrate: async () => {
    const data = await storage.get<Stats>(STORAGE_KEYS.stats);
    set({ ...defaults, ...(data ?? {}), hydrated: true });
  },

  reset: () => {
    set({ ...defaults, hydrated: true });
    persist(defaults);
  },
}));
