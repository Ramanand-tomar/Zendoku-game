import { Board, CELLS, Difficulty, EMPTY, Puzzle, SIZE } from './types';
import { mulberry32, RNG, shuffle } from './prng';
import { hasUniqueSolution, isValidPlacement } from './solver';
import { gradePuzzle } from './difficulty';

const CLUE_RANGES: Record<Difficulty, [number, number]> = {
  easy: [40, 45],
  medium: [32, 36],
  hard: [26, 30],
  expert: [22, 25],
};

function emptyBoard(): Board {
  return new Array(CELLS).fill(EMPTY);
}

// Build a full solved board with randomized backtracking using the seeded RNG.
function buildSolved(rng: RNG): Board {
  const board = emptyBoard();

  function fill(idx: number): boolean {
    if (idx === CELLS) return true;
    if (board[idx] !== EMPTY) return fill(idx + 1);
    const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng);
    for (const n of nums) {
      if (isValidPlacement(board, idx, n)) {
        board[idx] = n;
        if (fill(idx + 1)) return true;
        board[idx] = EMPTY;
      }
    }
    return false;
  }

  fill(0);
  return board;
}

export function generatePuzzle(difficulty: Difficulty, seed: number): Puzzle {
  const rng = mulberry32(seed);
  const solution = buildSolved(rng);
  const puzzle = solution.slice();

  const [minClues, maxClues] = CLUE_RANGES[difficulty];
  const targetClues = minClues + Math.floor(rng() * (maxClues - minClues + 1));
  const cellsToRemove = CELLS - targetClues;

  // Try to remove cells in random order, preserving uniqueness.
  const order = shuffle(
    Array.from({ length: CELLS }, (_, i) => i),
    rng,
  );

  let removed = 0;
  for (const idx of order) {
    if (removed >= cellsToRemove) break;
    const backup = puzzle[idx];
    if (backup === EMPTY) continue;
    puzzle[idx] = EMPTY;
    if (!hasUniqueSolution(puzzle)) {
      puzzle[idx] = backup;
    } else {
      removed++;
    }
  }

  let clues = 0;
  for (let i = 0; i < CELLS; i++) if (puzzle[i] !== EMPTY) clues++;

  return { puzzle, solution, difficulty, seed, clues };
}

// Graded generation: retries with derived seeds (seed, seed+1, seed+2, ...) until
// gradePuzzle classifies the result at the requested difficulty, or attempts run out.
// Deterministic for the same input. Used by screens; tests can call generatePuzzle directly.
export function generateGradedPuzzle(
  difficulty: Difficulty,
  seed: number,
  maxAttempts = 12,
): Puzzle {
  let bestFallback: Puzzle | null = null;
  for (let i = 0; i < maxAttempts; i++) {
    const candidate = generatePuzzle(difficulty, seed + i);
    const grade = gradePuzzle(candidate.puzzle);
    if (grade.difficulty === difficulty) return candidate;
    bestFallback = candidate;
  }
  // Couldn't match exactly — return the last attempt (still valid + unique).
  return bestFallback!;
}

export { SIZE };
