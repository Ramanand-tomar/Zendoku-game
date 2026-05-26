import { Board, SIZE, CELLS, EMPTY } from './types';

export function isValidPlacement(board: Board, idx: number, num: number): boolean {
  const row = Math.floor(idx / SIZE);
  const col = idx % SIZE;
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;

  for (let i = 0; i < SIZE; i++) {
    if (board[row * SIZE + i] === num) return false;
    if (board[i * SIZE + col] === num) return false;
  }
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (board[r * SIZE + c] === num) return false;
    }
  }
  return true;
}

// Counts solutions, short-circuits at `limit`. Used to verify uniqueness.
export function countSolutions(board: Board, limit = 2): number {
  const work = board.slice();
  let count = 0;

  function recur(): boolean {
    let idx = -1;
    for (let i = 0; i < CELLS; i++) {
      if (work[i] === EMPTY) {
        idx = i;
        break;
      }
    }
    if (idx === -1) {
      count++;
      return count >= limit; // stop signal
    }
    for (let n = 1; n <= 9; n++) {
      if (isValidPlacement(work, idx, n)) {
        work[idx] = n;
        if (recur()) return true;
        work[idx] = EMPTY;
      }
    }
    return false;
  }

  recur();
  return count;
}

export function solve(board: Board): Board | null {
  const work = board.slice();

  function recur(): boolean {
    let idx = -1;
    for (let i = 0; i < CELLS; i++) {
      if (work[i] === EMPTY) {
        idx = i;
        break;
      }
    }
    if (idx === -1) return true;
    for (let n = 1; n <= 9; n++) {
      if (isValidPlacement(work, idx, n)) {
        work[idx] = n;
        if (recur()) return true;
        work[idx] = EMPTY;
      }
    }
    return false;
  }

  return recur() ? work : null;
}

export function hasUniqueSolution(board: Board): boolean {
  return countSolutions(board, 2) === 1;
}
