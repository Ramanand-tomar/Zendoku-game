import { create } from 'zustand';
import {
  Board,
  CELLS,
  Difficulty,
  EMPTY,
  generateGradedPuzzle,
  Puzzle,
} from '../services/sudoku';
import { storage, STORAGE_KEYS } from '../utils/storage';
import { useCoinsStore } from './coinsStore';

const HINT_COST = 15;
const FREE_UNDOS_PER_GAME = 3;
const UNDOS_PER_AD = 3;

export const HINT_COIN_COST = HINT_COST;
export const UNDOS_PER_REWARDED_AD = UNDOS_PER_AD;
export type Notes = number[][]; // length 81; each entry is array of candidate digits 1..9

type MoveType = 'set' | 'note';
interface Move {
  type: MoveType;
  idx: number;
  before: number; // prior current value
  after: number; // new current value (for 'set')
  beforeNotes: number[]; // prior notes at idx
  afterNotes: number[]; // new notes at idx
}

export interface GameState {
  // puzzle data
  puzzle: Board; // given cells (immutable during game)
  solution: Board;
  current: Board; // user-filled cells (0 = empty)
  notes: Notes;
  difficulty: Difficulty;
  seed: number;
  // session
  selected: number | null;
  notesMode: boolean;
  elapsedMs: number;
  mistakes: number;
  hintsUsed: number;
  isPaused: boolean;
  isComplete: boolean;
  isDaily: boolean;
  history: Move[];
  redoStack: Move[];
  undosRemaining: number;
  // lifecycle
  hasActiveGame: boolean;
  hydrated: boolean;

  // actions
  newGame: (difficulty: Difficulty, seed?: number) => void;
  loadFromPuzzle: (p: Puzzle, opts?: { isDaily?: boolean }) => void;
  selectCell: (idx: number | null) => void;
  toggleNotesMode: () => void;
  enterNumber: (n: number) => void;
  toggleNote: (n: number) => void;
  erase: () => void;
  undo: () => void;
  grantUndos: (n: number) => void;
  resetMistakes: () => void;
  redo: () => void;
  useHint: () => void;
  pause: () => void;
  resume: () => void;
  tick: (deltaMs: number) => void;
  clearGame: () => void;
  hydrate: () => Promise<void>;
}

const emptyBoard = (): Board => new Array(CELLS).fill(EMPTY);
const emptyNotes = (): Notes => Array.from({ length: CELLS }, () => []);

function persist(state: GameState) {
  if (!state.hasActiveGame) {
    void storage.remove(STORAGE_KEYS.game);
    return;
  }
  void storage.set(STORAGE_KEYS.game, {
    puzzle: state.puzzle,
    solution: state.solution,
    current: state.current,
    notes: state.notes,
    difficulty: state.difficulty,
    seed: state.seed,
    elapsedMs: state.elapsedMs,
    mistakes: state.mistakes,
    hintsUsed: state.hintsUsed,
    isComplete: state.isComplete,
    isDaily: state.isDaily,
    undosRemaining: state.undosRemaining,
  });
}

function isSolved(current: Board, solution: Board): boolean {
  for (let i = 0; i < CELLS; i++) if (current[i] !== solution[i]) return false;
  return true;
}

export const useGameStore = create<GameState>((set, get) => ({
  puzzle: emptyBoard(),
  solution: emptyBoard(),
  current: emptyBoard(),
  notes: emptyNotes(),
  difficulty: 'easy',
  seed: 0,
  selected: null,
  notesMode: false,
  elapsedMs: 0,
  mistakes: 0,
  hintsUsed: 0,
  isPaused: false,
  isComplete: false,
  isDaily: false,
  history: [],
  redoStack: [],
  undosRemaining: FREE_UNDOS_PER_GAME,
  hasActiveGame: false,
  hydrated: false,

  newGame: (difficulty, seed) => {
    const actualSeed = seed ?? Math.floor(Math.random() * 0xffffffff);
    const p = generateGradedPuzzle(difficulty, actualSeed);
    set({
      puzzle: p.puzzle.slice(),
      solution: p.solution.slice(),
      current: p.puzzle.slice(),
      notes: emptyNotes(),
      difficulty,
      seed: actualSeed,
      selected: null,
      notesMode: false,
      elapsedMs: 0,
      mistakes: 0,
      hintsUsed: 0,
      isPaused: false,
      isComplete: false,
      isDaily: false,
      history: [],
      redoStack: [],
      undosRemaining: FREE_UNDOS_PER_GAME,
      hasActiveGame: true,
    });
    persist(get());
  },

  loadFromPuzzle: (p, opts) => {
    set({
      puzzle: p.puzzle.slice(),
      solution: p.solution.slice(),
      current: p.puzzle.slice(),
      notes: emptyNotes(),
      difficulty: p.difficulty,
      seed: p.seed,
      selected: null,
      notesMode: false,
      elapsedMs: 0,
      mistakes: 0,
      hintsUsed: 0,
      isPaused: false,
      isComplete: false,
      isDaily: !!opts?.isDaily,
      history: [],
      redoStack: [],
      undosRemaining: FREE_UNDOS_PER_GAME,
      hasActiveGame: true,
    });
    persist(get());
  },

  selectCell: (idx) => set({ selected: idx }),

  toggleNotesMode: () => set((s) => ({ notesMode: !s.notesMode })),

  enterNumber: (n) => {
    const s = get();
    const idx = s.selected;
    if (idx == null || s.isPaused || s.isComplete) return;
    if (s.puzzle[idx] !== EMPTY) return; // given cell, locked

    if (s.notesMode) {
      get().toggleNote(n);
      return;
    }

    const before = s.current[idx];
    const after = before === n ? EMPTY : n;
    if (before === after) return;

    const newCurrent = s.current.slice();
    newCurrent[idx] = after;
    const newNotes = s.notes.slice();
    newNotes[idx] = [];
    const move: Move = {
      type: 'set',
      idx,
      before,
      after,
      beforeNotes: s.notes[idx],
      afterNotes: [],
    };
    const mistakes = s.mistakes + (after !== EMPTY && after !== s.solution[idx] ? 1 : 0);
    const complete = isSolved(newCurrent, s.solution);

    set({
      current: newCurrent,
      notes: newNotes,
      history: [...s.history, move].slice(-100),
      redoStack: [],
      mistakes,
      isComplete: complete,
    });
    persist(get());
  },

  toggleNote: (n) => {
    const s = get();
    const idx = s.selected;
    if (idx == null || s.isPaused || s.isComplete) return;
    if (s.puzzle[idx] !== EMPTY) return;
    if (s.current[idx] !== EMPTY) return; // can't note over a filled cell

    const beforeNotes = s.notes[idx];
    const has = beforeNotes.includes(n);
    const afterNotes = has ? beforeNotes.filter((x) => x !== n) : [...beforeNotes, n].sort();
    const newNotes = s.notes.slice();
    newNotes[idx] = afterNotes;
    const move: Move = {
      type: 'note',
      idx,
      before: s.current[idx],
      after: s.current[idx],
      beforeNotes,
      afterNotes,
    };
    set({
      notes: newNotes,
      history: [...s.history, move].slice(-100),
      redoStack: [],
    });
    persist(get());
  },

  erase: () => {
    const s = get();
    const idx = s.selected;
    if (idx == null || s.isPaused || s.isComplete) return;
    if (s.puzzle[idx] !== EMPTY) return;
    const before = s.current[idx];
    const beforeNotes = s.notes[idx];
    if (before === EMPTY && beforeNotes.length === 0) return;

    const newCurrent = s.current.slice();
    newCurrent[idx] = EMPTY;
    const newNotes = s.notes.slice();
    newNotes[idx] = [];
    const move: Move = {
      type: 'set',
      idx,
      before,
      after: EMPTY,
      beforeNotes,
      afterNotes: [],
    };
    set({
      current: newCurrent,
      notes: newNotes,
      history: [...s.history, move].slice(-100),
      redoStack: [],
    });
    persist(get());
  },

  undo: () => {
    const s = get();
    if (s.history.length === 0) return;
    if (s.undosRemaining <= 0) return; // gated; UI shows rewarded ad button
    const move = s.history[s.history.length - 1];
    const newCurrent = s.current.slice();
    const newNotes = s.notes.slice();
    newCurrent[move.idx] = move.before;
    newNotes[move.idx] = move.beforeNotes;
    set({
      current: newCurrent,
      notes: newNotes,
      history: s.history.slice(0, -1),
      redoStack: [...s.redoStack, move],
      isComplete: false,
      undosRemaining: s.undosRemaining - 1,
    });
    persist(get());
  },

  grantUndos: (n) => {
    const s = get();
    set({ undosRemaining: s.undosRemaining + n });
    persist(get());
  },

  resetMistakes: () => {
    set({ mistakes: 0 });
    persist(get());
  },

  redo: () => {
    const s = get();
    if (s.redoStack.length === 0) return;
    const move = s.redoStack[s.redoStack.length - 1];
    const newCurrent = s.current.slice();
    const newNotes = s.notes.slice();
    newCurrent[move.idx] = move.after;
    newNotes[move.idx] = move.afterNotes;
    const complete = isSolved(newCurrent, s.solution);
    set({
      current: newCurrent,
      notes: newNotes,
      history: [...s.history, move],
      redoStack: s.redoStack.slice(0, -1),
      isComplete: complete,
    });
    persist(get());
  },

  useHint: () => {
    const s = get();
    const idx = s.selected;
    if (idx == null || s.isPaused || s.isComplete) return;
    if (s.puzzle[idx] !== EMPTY) return;
    if (s.current[idx] === s.solution[idx]) return;
    // Spend coins; refuse if balance too low.
    if (!useCoinsStore.getState().spend(HINT_COST)) return;
    const before = s.current[idx];
    const after = s.solution[idx];
    const newCurrent = s.current.slice();
    newCurrent[idx] = after;
    const newNotes = s.notes.slice();
    newNotes[idx] = [];
    const move: Move = {
      type: 'set',
      idx,
      before,
      after,
      beforeNotes: s.notes[idx],
      afterNotes: [],
    };
    const complete = isSolved(newCurrent, s.solution);
    set({
      current: newCurrent,
      notes: newNotes,
      hintsUsed: s.hintsUsed + 1,
      history: [...s.history, move].slice(-100),
      redoStack: [],
      isComplete: complete,
    });
    persist(get());
  },

  pause: () => set({ isPaused: true }),
  resume: () => set({ isPaused: false }),
  tick: (deltaMs) => {
    const s = get();
    if (s.isPaused || s.isComplete) return;
    set({ elapsedMs: s.elapsedMs + deltaMs });
  },

  clearGame: () => {
    set({
      puzzle: emptyBoard(),
      solution: emptyBoard(),
      current: emptyBoard(),
      notes: emptyNotes(),
      difficulty: 'easy',
      seed: 0,
      selected: null,
      notesMode: false,
      elapsedMs: 0,
      mistakes: 0,
      hintsUsed: 0,
      isPaused: false,
      isComplete: false,
      isDaily: false,
      history: [],
      redoStack: [],
      undosRemaining: FREE_UNDOS_PER_GAME,
      hasActiveGame: false,
    });
    void storage.remove(STORAGE_KEYS.game);
  },

  hydrate: async () => {
    const data = await storage.get<{
      puzzle: Board;
      solution: Board;
      current: Board;
      notes: Notes;
      difficulty: Difficulty;
      seed: number;
      elapsedMs: number;
      mistakes: number;
      hintsUsed: number;
      isComplete: boolean;
      isDaily?: boolean;
      undosRemaining?: number;
    }>(STORAGE_KEYS.game);
    if (data && data.puzzle && data.solution && data.current) {
      set({
        puzzle: data.puzzle,
        solution: data.solution,
        current: data.current,
        notes: data.notes ?? emptyNotes(),
        difficulty: data.difficulty,
        seed: data.seed,
        elapsedMs: data.elapsedMs,
        mistakes: data.mistakes,
        hintsUsed: data.hintsUsed,
        isComplete: !!data.isComplete,
        isDaily: !!data.isDaily,
        undosRemaining: data.undosRemaining ?? FREE_UNDOS_PER_GAME,
        hasActiveGame: true,
        hydrated: true,
      });
    } else {
      set({ hydrated: true });
    }
  },
}));
