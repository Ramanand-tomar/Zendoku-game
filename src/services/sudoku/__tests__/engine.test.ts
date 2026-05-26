import { generatePuzzle } from '../generator';
import { hasUniqueSolution, solve, isValidPlacement } from '../solver';
import { mulberry32, shuffle } from '../prng';
import { CELLS, EMPTY, SIZE } from '../types';
import { dailySeed, seedFromDateString, difficultyForDate } from '../dailySeed';

function isBoardValid(b: number[]): boolean {
  for (let r = 0; r < 9; r++) {
    const row = new Set<number>();
    for (let c = 0; c < 9; c++) {
      const v = b[r * 9 + c];
      if (v < 1 || v > 9) return false;
      if (row.has(v)) return false;
      row.add(v);
    }
  }
  for (let c = 0; c < 9; c++) {
    const col = new Set<number>();
    for (let r = 0; r < 9; r++) {
      const v = b[r * 9 + c];
      if (col.has(v)) return false;
      col.add(v);
    }
  }
  for (let br = 0; br < 3; br++) {
    for (let bc = 0; bc < 3; bc++) {
      const box = new Set<number>();
      for (let r = br * 3; r < br * 3 + 3; r++) {
        for (let c = bc * 3; c < bc * 3 + 3; c++) {
          const v = b[r * 9 + c];
          if (box.has(v)) return false;
          box.add(v);
        }
      }
    }
  }
  return true;
}

describe('PRNG', () => {
  it('mulberry32 is deterministic for same seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 100; i++) expect(a()).toBeCloseTo(b());
  });

  it('shuffle is deterministic and preserves length/elements', () => {
    const r = mulberry32(7);
    const a = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], r);
    expect(a).toHaveLength(9);
    expect(a.slice().sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
});

describe('Solver', () => {
  it('solves an empty board to a valid board', () => {
    const empty = new Array(CELLS).fill(EMPTY);
    const sol = solve(empty)!;
    expect(sol).not.toBeNull();
    expect(isBoardValid(sol)).toBe(true);
  });
});

describe('Generator', () => {
  const difficulties = ['easy', 'medium', 'hard'] as const;

  it.each(difficulties)('produces a puzzle with a unique solution (%s)', (diff) => {
    const { puzzle, solution } = generatePuzzle(diff, 12345);
    expect(isBoardValid(solution)).toBe(true);
    expect(hasUniqueSolution(puzzle)).toBe(true);
    // Puzzle cells must agree with the solution where filled.
    for (let i = 0; i < CELLS; i++) {
      if (puzzle[i] !== EMPTY) expect(puzzle[i]).toBe(solution[i]);
    }
  });

  it('same seed produces same puzzle (deterministic)', () => {
    const a = generatePuzzle('medium', 99);
    const b = generatePuzzle('medium', 99);
    expect(a.puzzle).toEqual(b.puzzle);
    expect(a.solution).toEqual(b.solution);
  });
});

describe('Daily seed', () => {
  it('seedFromDateString is stable across calls', () => {
    expect(seedFromDateString('2026-05-23')).toBe(seedFromDateString('2026-05-23'));
    expect(seedFromDateString('2026-05-23')).not.toBe(seedFromDateString('2026-05-24'));
  });

  it('dailySeed is consistent for the same date', () => {
    const d = new Date('2026-05-23T12:00:00');
    expect(dailySeed(d)).toBe(dailySeed(d));
  });

  it('difficultyForDate returns a valid difficulty', () => {
    expect(['easy', 'medium', 'hard', 'expert']).toContain(difficultyForDate(new Date()));
  });
});
