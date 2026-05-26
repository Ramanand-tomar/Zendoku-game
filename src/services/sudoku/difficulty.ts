import { Board, CELLS, Difficulty, EMPTY, SIZE } from './types';
import { hasUniqueSolution, isValidPlacement } from './solver';

// Technique tiers used by the grader. Higher = harder.
export type Technique = 'nakedSingle' | 'hiddenSingle' | 'lockedCandidates' | 'nakedPair' | 'guess';

const TECHNIQUE_RANK: Record<Technique, number> = {
  nakedSingle: 0,
  hiddenSingle: 1,
  lockedCandidates: 2,
  nakedPair: 3,
  guess: 4,
};

export interface GradeReport {
  difficulty: Difficulty;
  hardest: Technique;
  techniqueCounts: Record<Technique, number>;
}

const ALL_DIGITS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]);

function rowIdxs(r: number): number[] {
  const out: number[] = [];
  for (let c = 0; c < SIZE; c++) out.push(r * SIZE + c);
  return out;
}
function colIdxs(c: number): number[] {
  const out: number[] = [];
  for (let r = 0; r < SIZE; r++) out.push(r * SIZE + c);
  return out;
}
function boxIdxs(b: number): number[] {
  const out: number[] = [];
  const br = Math.floor(b / 3) * 3;
  const bc = (b % 3) * 3;
  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) out.push(r * SIZE + c);
  }
  return out;
}

function units(): number[][] {
  const all: number[][] = [];
  for (let i = 0; i < SIZE; i++) all.push(rowIdxs(i), colIdxs(i), boxIdxs(i));
  return all;
}

function buildCandidates(board: Board): Set<number>[] {
  const cand: Set<number>[] = new Array(CELLS);
  for (let i = 0; i < CELLS; i++) {
    if (board[i] !== EMPTY) {
      cand[i] = new Set();
      continue;
    }
    const s = new Set(ALL_DIGITS);
    const r = Math.floor(i / SIZE);
    const c = i % SIZE;
    for (let k = 0; k < SIZE; k++) {
      s.delete(board[r * SIZE + k]);
      s.delete(board[k * SIZE + c]);
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let rr = br; rr < br + 3; rr++) {
      for (let cc = bc; cc < bc + 3; cc++) {
        s.delete(board[rr * SIZE + cc]);
      }
    }
    cand[i] = s;
  }
  return cand;
}

// Returns the first idx with a naked single, or -1.
function findNakedSingle(cand: Set<number>[]): { idx: number; n: number } | null {
  for (let i = 0; i < CELLS; i++) {
    if (cand[i].size === 1) {
      const n = cand[i].values().next().value as number;
      return { idx: i, n };
    }
  }
  return null;
}

// Hidden single: in a unit, a digit fits in only one cell.
function findHiddenSingle(
  cand: Set<number>[],
  board: Board,
): { idx: number; n: number } | null {
  for (const unit of units()) {
    for (let n = 1; n <= 9; n++) {
      let lastIdx = -1;
      let count = 0;
      for (const idx of unit) {
        if (board[idx] === n) {
          count = -1;
          break;
        }
        if (cand[idx].has(n)) {
          lastIdx = idx;
          count++;
        }
      }
      if (count === 1) return { idx: lastIdx, n };
    }
  }
  return null;
}

// Locked candidates (pointing/claiming): a digit in a box restricted to one row/col,
// so it can be eliminated from the rest of that row/col. Returns true if any elim made.
function applyLockedCandidates(cand: Set<number>[]): boolean {
  let changed = false;
  for (let b = 0; b < 9; b++) {
    const box = boxIdxs(b);
    for (let n = 1; n <= 9; n++) {
      const cellsWithN = box.filter((i) => cand[i].has(n));
      if (cellsWithN.length < 2) continue;
      const rows = new Set(cellsWithN.map((i) => Math.floor(i / SIZE)));
      const cols = new Set(cellsWithN.map((i) => i % SIZE));
      if (rows.size === 1) {
        const r = cellsWithN[0] / SIZE | 0;
        for (const idx of rowIdxs(r)) {
          if (!box.includes(idx) && cand[idx].delete(n)) changed = true;
        }
      }
      if (cols.size === 1) {
        const c = cellsWithN[0] % SIZE;
        for (const idx of colIdxs(c)) {
          if (!box.includes(idx) && cand[idx].delete(n)) changed = true;
        }
      }
    }
  }
  return changed;
}

// Naked pair: in a unit, two cells each have exactly the same two candidates;
// those two digits can be eliminated from the other cells of the unit.
function applyNakedPair(cand: Set<number>[]): boolean {
  let changed = false;
  for (const unit of units()) {
    const pairs = unit.filter((i) => cand[i].size === 2);
    for (let a = 0; a < pairs.length; a++) {
      for (let b = a + 1; b < pairs.length; b++) {
        const ai = pairs[a];
        const bi = pairs[b];
        const sa = cand[ai];
        const sb = cand[bi];
        if (sa.size !== 2 || sb.size !== 2) continue;
        let match = true;
        for (const v of sa) if (!sb.has(v)) { match = false; break; }
        if (!match) continue;
        const [x, y] = [...sa];
        for (const idx of unit) {
          if (idx === ai || idx === bi) continue;
          if (cand[idx].delete(x)) changed = true;
          if (cand[idx].delete(y)) changed = true;
        }
      }
    }
  }
  return changed;
}

function placeAndUpdate(board: Board, cand: Set<number>[], idx: number, n: number): void {
  board[idx] = n;
  cand[idx] = new Set();
  const r = Math.floor(idx / SIZE);
  const c = idx % SIZE;
  for (let k = 0; k < SIZE; k++) {
    cand[r * SIZE + k].delete(n);
    cand[k * SIZE + c].delete(n);
  }
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let rr = br; rr < br + 3; rr++) {
    for (let cc = bc; cc < bc + 3; cc++) {
      cand[rr * SIZE + cc].delete(n);
    }
  }
}

function isFull(board: Board): boolean {
  for (let i = 0; i < CELLS; i++) if (board[i] === EMPTY) return false;
  return true;
}

export function gradePuzzle(input: Board): GradeReport {
  const board = input.slice();
  const cand = buildCandidates(board);
  const counts: Record<Technique, number> = {
    nakedSingle: 0,
    hiddenSingle: 0,
    lockedCandidates: 0,
    nakedPair: 0,
    guess: 0,
  };

  let progress = true;
  while (progress && !isFull(board)) {
    progress = false;

    const ns = findNakedSingle(cand);
    if (ns) {
      placeAndUpdate(board, cand, ns.idx, ns.n);
      counts.nakedSingle++;
      progress = true;
      continue;
    }
    const hs = findHiddenSingle(cand, board);
    if (hs) {
      placeAndUpdate(board, cand, hs.idx, hs.n);
      counts.hiddenSingle++;
      progress = true;
      continue;
    }
    if (applyLockedCandidates(cand)) {
      counts.lockedCandidates++;
      progress = true;
      continue;
    }
    if (applyNakedPair(cand)) {
      counts.nakedPair++;
      progress = true;
      continue;
    }
  }

  if (!isFull(board)) {
    // Fell back to guessing. Verify uniqueness still holds (sanity).
    counts.guess = 1;
  }

  const hardest: Technique = counts.guess
    ? 'guess'
    : counts.nakedPair
    ? 'nakedPair'
    : counts.lockedCandidates
    ? 'lockedCandidates'
    : counts.hiddenSingle
    ? 'hiddenSingle'
    : 'nakedSingle';

  const difficulty: Difficulty =
    TECHNIQUE_RANK[hardest] === 0
      ? 'easy'
      : TECHNIQUE_RANK[hardest] === 1
      ? counts.hiddenSingle > 5
        ? 'medium'
        : 'easy'
      : TECHNIQUE_RANK[hardest] === 2
      ? 'medium'
      : TECHNIQUE_RANK[hardest] === 3
      ? 'hard'
      : 'expert';

  return { difficulty, hardest, techniqueCounts: counts };
}

// Coarse helper: do techniques in `techniques` solve the puzzle to completion?
export function isSolvableByTechniques(input: Board, maxRank: number): boolean {
  const report = gradePuzzle(input);
  return TECHNIQUE_RANK[report.hardest] <= maxRank && report.hardest !== 'guess'
    ? hasUniqueSolution(input)
    : false;
}

export { TECHNIQUE_RANK };

// suppress unused-import warning
void isValidPlacement;
