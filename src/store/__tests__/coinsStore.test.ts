/**
 * Tests for the coins store. We mock AsyncStorage so persistence doesn't try to
 * hit native modules. The store's actions are otherwise pure JS.
 */
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn().mockResolvedValue(null),
    setItem: jest.fn().mockResolvedValue(undefined),
    removeItem: jest.fn().mockResolvedValue(undefined),
  },
}));

import { useCoinsStore } from '../coinsStore';

function reset(balance = 0) {
  useCoinsStore.setState({ balance, hydrated: true });
}

describe('coinsStore', () => {
  describe('earn', () => {
    it('adds coins to the balance', () => {
      reset(10);
      useCoinsStore.getState().earn(5);
      expect(useCoinsStore.getState().balance).toBe(15);
    });

    it('never goes below zero even if asked to earn negative', () => {
      reset(2);
      useCoinsStore.getState().earn(-10);
      expect(useCoinsStore.getState().balance).toBe(0);
    });
  });

  describe('spend', () => {
    it('debits and returns true when affordable', () => {
      reset(50);
      const ok = useCoinsStore.getState().spend(15);
      expect(ok).toBe(true);
      expect(useCoinsStore.getState().balance).toBe(35);
    });

    it('refuses (and leaves balance untouched) when not affordable', () => {
      reset(10);
      const ok = useCoinsStore.getState().spend(15);
      expect(ok).toBe(false);
      expect(useCoinsStore.getState().balance).toBe(10);
    });

    it('allows spending exactly the balance', () => {
      reset(15);
      const ok = useCoinsStore.getState().spend(15);
      expect(ok).toBe(true);
      expect(useCoinsStore.getState().balance).toBe(0);
    });
  });

  describe('awardForWin', () => {
    it('awards base reward by difficulty', () => {
      reset(0);
      const total = useCoinsStore.getState().awardForWin({
        difficulty: 'easy',
        mistakes: 1,
        hintsUsed: 1,
        isDaily: false,
      });
      expect(total).toBe(5);
      expect(useCoinsStore.getState().balance).toBe(5);
    });

    it('doubles for a flawless run (no mistakes, no hints)', () => {
      reset(0);
      const total = useCoinsStore.getState().awardForWin({
        difficulty: 'medium',
        mistakes: 0,
        hintsUsed: 0,
        isDaily: false,
      });
      // base 10 + perfect bonus 10
      expect(total).toBe(20);
    });

    it('adds +15 daily bonus', () => {
      reset(0);
      const total = useCoinsStore.getState().awardForWin({
        difficulty: 'easy',
        mistakes: 1,
        hintsUsed: 0,
        isDaily: true,
      });
      // base 5 + daily 15
      expect(total).toBe(20);
    });

    it('stacks flawless + daily on Expert (max payout)', () => {
      reset(0);
      const total = useCoinsStore.getState().awardForWin({
        difficulty: 'expert',
        mistakes: 0,
        hintsUsed: 0,
        isDaily: true,
      });
      // base 40 + perfect 40 + daily 15 = 95
      expect(total).toBe(95);
    });

    it('does not give perfect bonus if any mistake was made', () => {
      reset(0);
      const total = useCoinsStore.getState().awardForWin({
        difficulty: 'hard',
        mistakes: 1,
        hintsUsed: 0,
        isDaily: false,
      });
      expect(total).toBe(20);
    });

    it('does not give perfect bonus if any hint was used', () => {
      reset(0);
      const total = useCoinsStore.getState().awardForWin({
        difficulty: 'hard',
        mistakes: 0,
        hintsUsed: 1,
        isDaily: false,
      });
      expect(total).toBe(20);
    });
  });
});
