import { Difficulty } from './types';

// Stable 32-bit hash of a YYYY-MM-DD string (FNV-1a).
export function seedFromDateString(dateStr: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < dateStr.length; i++) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function todayDateString(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Difficulty rotates by weekday: Mon easy ramping to Sun expert.
const WEEKDAY_DIFFICULTY: Difficulty[] = [
  'medium', // Sun
  'easy', // Mon
  'easy', // Tue
  'medium', // Wed
  'medium', // Thu
  'hard', // Fri
  'expert', // Sat
];

export function difficultyForDate(d: Date = new Date()): Difficulty {
  return WEEKDAY_DIFFICULTY[d.getDay()];
}

export function dailySeed(d: Date = new Date()): number {
  return seedFromDateString(todayDateString(d));
}
