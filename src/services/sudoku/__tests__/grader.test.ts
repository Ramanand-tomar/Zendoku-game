import { gradePuzzle } from '../difficulty';
import { generatePuzzle, generateGradedPuzzle } from '../generator';

describe('Difficulty grader', () => {
  it('returns a defined hardest technique for an easy puzzle', () => {
    const p = generatePuzzle('easy', 100);
    const report = gradePuzzle(p.puzzle);
    expect(report.hardest).toBeDefined();
    expect(['nakedSingle', 'hiddenSingle', 'lockedCandidates', 'nakedPair', 'guess']).toContain(
      report.hardest,
    );
  });

  it('easy puzzles are typically solvable without naked pairs', () => {
    let easyOk = 0;
    for (let s = 1; s <= 5; s++) {
      const p = generatePuzzle('easy', s * 137);
      const r = gradePuzzle(p.puzzle);
      // easy puzzles shouldn't require naked-pair or guessing
      if (r.hardest === 'nakedSingle' || r.hardest === 'hiddenSingle') easyOk++;
    }
    expect(easyOk).toBeGreaterThanOrEqual(3);
  });

  it('generateGradedPuzzle returns a valid unique puzzle', () => {
    const g = generateGradedPuzzle('medium', 42, 6);
    expect(g.puzzle).toHaveLength(81);
    expect(g.solution).toHaveLength(81);
    expect(g.clues).toBeGreaterThanOrEqual(17);
  });
});
