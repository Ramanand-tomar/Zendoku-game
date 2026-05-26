import { Difficulty } from '../sudoku';

export interface AchievementContext {
  difficulty: Difficulty;
  elapsedMs: number;
  mistakes: number;
  hintsUsed: number;
  isDaily: boolean;
  totalCompleted: number;
  streakCurrent: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  check: (ctx: AchievementContext) => boolean;
}

const minutes = (m: number) => m * 60 * 1000;

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_win',
    title: 'First steps',
    description: 'Solve your first puzzle.',
    check: (c) => c.totalCompleted >= 1,
  },
  {
    id: 'wins_10',
    title: 'Getting the hang of it',
    description: 'Solve 10 puzzles.',
    check: (c) => c.totalCompleted >= 10,
  },
  {
    id: 'wins_50',
    title: 'Half-century',
    description: 'Solve 50 puzzles.',
    check: (c) => c.totalCompleted >= 50,
  },
  {
    id: 'wins_100',
    title: 'Centurion',
    description: 'Solve 100 puzzles.',
    check: (c) => c.totalCompleted >= 100,
  },
  {
    id: 'first_expert',
    title: 'Expert tier',
    description: 'Solve an Expert puzzle.',
    check: (c) => c.difficulty === 'expert',
  },
  {
    id: 'first_hard',
    title: 'No more easy mode',
    description: 'Solve a Hard puzzle.',
    check: (c) => c.difficulty === 'hard',
  },
  {
    id: 'no_mistakes',
    title: 'Clean run',
    description: 'Solve a puzzle with no mistakes.',
    check: (c) => c.mistakes === 0,
  },
  {
    id: 'no_hints',
    title: 'On your own',
    description: 'Solve a puzzle without hints.',
    check: (c) => c.hintsUsed === 0,
  },
  {
    id: 'flawless',
    title: 'Flawless',
    description: 'Solve a puzzle with no mistakes AND no hints.',
    check: (c) => c.mistakes === 0 && c.hintsUsed === 0,
  },
  {
    id: 'flawless_hard',
    title: 'Untouchable',
    description: 'Flawless Hard puzzle (no mistakes, no hints).',
    check: (c) => c.difficulty === 'hard' && c.mistakes === 0 && c.hintsUsed === 0,
  },
  {
    id: 'flawless_expert',
    title: 'Grandmaster',
    description: 'Flawless Expert puzzle.',
    check: (c) => c.difficulty === 'expert' && c.mistakes === 0 && c.hintsUsed === 0,
  },
  {
    id: 'sub3_easy',
    title: 'Sub-3 Easy',
    description: 'Solve an Easy puzzle under 3 minutes.',
    check: (c) => c.difficulty === 'easy' && c.elapsedMs < minutes(3),
  },
  {
    id: 'sub5_medium',
    title: 'Sub-5 Medium',
    description: 'Solve a Medium puzzle under 5 minutes.',
    check: (c) => c.difficulty === 'medium' && c.elapsedMs < minutes(5),
  },
  {
    id: 'sub10_hard',
    title: 'Sub-10 Hard',
    description: 'Solve a Hard puzzle under 10 minutes.',
    check: (c) => c.difficulty === 'hard' && c.elapsedMs < minutes(10),
  },
  {
    id: 'sub15_expert',
    title: 'Sub-15 Expert',
    description: 'Solve an Expert puzzle under 15 minutes.',
    check: (c) => c.difficulty === 'expert' && c.elapsedMs < minutes(15),
  },
  {
    id: 'streak_3',
    title: 'On a roll',
    description: 'Daily streak of 3.',
    check: (c) => c.streakCurrent >= 3,
  },
  {
    id: 'streak_7',
    title: 'Weekly habit',
    description: 'Daily streak of 7.',
    check: (c) => c.streakCurrent >= 7,
  },
  {
    id: 'streak_14',
    title: 'Two weeks strong',
    description: 'Daily streak of 14.',
    check: (c) => c.streakCurrent >= 14,
  },
  {
    id: 'streak_30',
    title: 'One month strong',
    description: 'Daily streak of 30.',
    check: (c) => c.streakCurrent >= 30,
  },
  {
    id: 'daily_first',
    title: 'Daily devotee',
    description: 'Solve your first daily challenge.',
    check: (c) => c.isDaily,
  },
];
