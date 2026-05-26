export type Cell = number; // 0 = empty, 1..9 = filled
export type Board = Cell[]; // length 81, row-major (r*9 + c)

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export interface Puzzle {
  puzzle: Board;
  solution: Board;
  difficulty: Difficulty;
  seed: number;
  clues: number;
}

export const EMPTY: Cell = 0;
export const SIZE = 9;
export const CELLS = 81;
