import { Board, CELLS, EMPTY } from '../services/sudoku/types';

/**
 * Returns the percentage of user-fillable cells (those not given by the puzzle)
 * that the user has filled with any value. Integer 0..100.
 *
 * - "given" cells (puzzle[i] !== 0) are excluded from both numerator and
 *   denominator. We only measure user progress on cells the user can actually
 *   change.
 * - A wrong number still counts as "filled" — this is a progress indicator,
 *   not a correctness indicator.
 */
export function calculateFillPct(puzzle: Board, current: Board): number {
  let filled = 0;
  let total = 0;
  for (let i = 0; i < CELLS; i++) {
    if (puzzle[i] === EMPTY) {
      total++;
      if (current[i] !== EMPTY) filled++;
    }
  }
  if (total === 0) return 0;
  return Math.round((filled / total) * 100);
}
