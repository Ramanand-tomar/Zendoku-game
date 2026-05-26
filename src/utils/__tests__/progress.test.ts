import { calculateFillPct } from '../progress';
import { Board, CELLS, EMPTY } from '../../services/sudoku/types';

function makeBoard(fn: (i: number) => number): Board {
  return Array.from({ length: CELLS }, (_, i) => fn(i));
}

describe('calculateFillPct', () => {
  it('returns 0 when no cells are filled', () => {
    const puzzle = makeBoard((i) => (i < 30 ? (i % 9) + 1 : EMPTY));
    const current = puzzle.slice();
    expect(calculateFillPct(puzzle, current)).toBe(0);
  });

  it('returns 100 when all empty cells are filled (right or wrong)', () => {
    const puzzle = makeBoard((i) => (i < 30 ? (i % 9) + 1 : EMPTY));
    const current = puzzle.slice();
    for (let i = 30; i < CELLS; i++) current[i] = 1;
    expect(calculateFillPct(puzzle, current)).toBe(100);
  });

  it('returns 50 when half of fillable cells are filled', () => {
    const puzzle = makeBoard((i) => (i < CELLS - 40 ? 1 : EMPTY)); // 40 empties
    const current = puzzle.slice();
    for (let i = CELLS - 40; i < CELLS - 20; i++) current[i] = 5; // fill 20 of 40
    expect(calculateFillPct(puzzle, current)).toBe(50);
  });

  it('does not count given cells in either numerator or denominator', () => {
    // Single empty cell, filled. Should be 100% — given cells excluded.
    const puzzle = makeBoard((i) => (i === 0 ? EMPTY : (i % 9) + 1));
    const current = puzzle.slice();
    current[0] = 7;
    expect(calculateFillPct(puzzle, current)).toBe(100);
  });

  it('a wrong number still counts as filled (progress, not correctness)', () => {
    const puzzle = makeBoard((i) => (i === 0 ? EMPTY : 1));
    const current = puzzle.slice();
    current[0] = 9; // arbitrary value — progress is still 100%
    expect(calculateFillPct(puzzle, current)).toBe(100);
  });

  it('returns 0 when there are no empty cells (edge: nothing to fill)', () => {
    const puzzle = makeBoard(() => 1);
    expect(calculateFillPct(puzzle, puzzle)).toBe(0);
  });

  it('rounds correctly (33.3% -> 33)', () => {
    const puzzle = makeBoard((i) => (i < CELLS - 3 ? 1 : EMPTY)); // 3 empties
    const current = puzzle.slice();
    current[CELLS - 1] = 5; // fill 1 of 3
    expect(calculateFillPct(puzzle, current)).toBe(33);
  });
});
