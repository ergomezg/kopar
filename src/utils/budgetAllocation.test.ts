import { describe, it, expect } from 'vitest';
import {
  adjustCategoryPercentage,
  autoBalancePercentages,
  DEFAULT_CATEGORY_PERCENTAGES,
} from './budgetAllocation';

describe('budgetAllocation utils', () => {
  const categoryIds = ['cat_fijos', 'cat_recurrentes', 'cat_ocasionales', 'cat_imprevistos'];

  describe('adjustCategoryPercentage', () => {
    it('adjusts percentages proportionally without locks, keeping total at 100%', () => {
      const initial = {
        cat_fijos: 50,
        cat_recurrentes: 20,
        cat_ocasionales: 20,
        cat_imprevistos: 10,
      };
      const locked = {};

      // Increase cat_fijos from 50 to 60 (+10 delta)
      const adjusted = adjustCategoryPercentage(categoryIds, initial, locked, 'cat_fijos', 60);

      expect(adjusted.cat_fijos).toBe(60);
      const total = Object.values(adjusted).reduce((sum, v) => sum + v, 0);
      expect(total).toBe(100);
      // Other categories should have absorbed the -10 delta proportionally
      expect(adjusted.cat_recurrentes).toBeLessThan(initial.cat_recurrentes);
    });

    it('preserves locked categories and only adjusts unlocked categories', () => {
      const initial = {
        cat_fijos: 50,
        cat_recurrentes: 20,
        cat_ocasionales: 20,
        cat_imprevistos: 10,
      };
      const locked = {
        cat_recurrentes: true, // locked at 20%
      };

      // Increase cat_fijos from 50 to 70 (+20 delta)
      const adjusted = adjustCategoryPercentage(categoryIds, initial, locked, 'cat_fijos', 70);

      expect(adjusted.cat_fijos).toBe(70);
      expect(adjusted.cat_recurrentes).toBe(20); // Remained locked!
      const total = Object.values(adjusted).reduce((sum, v) => sum + v, 0);
      expect(total).toBe(100);
    });

    it('ignores direct change attempts on a locked category', () => {
      const initial = {
        cat_fijos: 50,
        cat_recurrentes: 20,
        cat_ocasionales: 20,
        cat_imprevistos: 10,
      };
      const locked = {
        cat_fijos: true,
      };

      const adjusted = adjustCategoryPercentage(categoryIds, initial, locked, 'cat_fijos', 80);
      expect(adjusted).toEqual(initial);
    });

    it('clamps to max unlocked headroom if user tries to exceed 100 - lockedSum', () => {
      const initial = {
        cat_fijos: 60,
        cat_recurrentes: 20,
        cat_ocasionales: 10,
        cat_imprevistos: 10,
      };
      const locked = {
        cat_fijos: true, // 60% locked -> max available for unlocked is 40%
      };

      // Trying to set cat_recurrentes to 90%
      const adjusted = adjustCategoryPercentage(categoryIds, initial, locked, 'cat_recurrentes', 90);

      expect(adjusted.cat_fijos).toBe(60);
      expect(adjusted.cat_recurrentes).toBe(40); // Clamped to 40%
      expect(adjusted.cat_ocasionales).toBe(0);
      expect(adjusted.cat_imprevistos).toBe(0);
      const total = Object.values(adjusted).reduce((sum, v) => sum + v, 0);
      expect(total).toBe(100);
    });
  });

  describe('autoBalancePercentages', () => {
    it('rebalances unlocked categories to total 100% when under 100%', () => {
      const current = {
        cat_fijos: 30,
        cat_recurrentes: 15,
        cat_ocasionales: 15,
        cat_imprevistos: 10,
      }; // sum = 70%
      const locked = {
        cat_fijos: true, // locked at 30%
      };

      const balanced = autoBalancePercentages(categoryIds, current, locked);

      expect(balanced.cat_fijos).toBe(30); // remains 30%
      const total = Object.values(balanced).reduce((sum, v) => sum + v, 0);
      expect(total).toBe(100);
    });

    it('rebalances unlocked categories to total 100% when over 100%', () => {
      const current = {
        cat_fijos: 50,
        cat_recurrentes: 30,
        cat_ocasionales: 30,
        cat_imprevistos: 20,
      }; // sum = 130%
      const locked = {
        cat_fijos: true, // locked at 50%
      };

      const balanced = autoBalancePercentages(categoryIds, current, locked);

      expect(balanced.cat_fijos).toBe(50);
      const total = Object.values(balanced).reduce((sum, v) => sum + v, 0);
      expect(total).toBe(100);
      // Unlocked sum = 50
      expect(balanced.cat_recurrentes + balanced.cat_ocasionales + balanced.cat_imprevistos).toBe(50);
    });

    it('distributes evenly if all unlocked categories are currently at 0', () => {
      const current = {
        cat_fijos: 40,
        cat_recurrentes: 0,
        cat_ocasionales: 0,
        cat_imprevistos: 0,
      };
      const locked = {
        cat_fijos: true, // 40% locked -> 60% left for 3 unlocked categories
      };

      const balanced = autoBalancePercentages(categoryIds, current, locked);

      expect(balanced.cat_fijos).toBe(40);
      expect(balanced.cat_recurrentes).toBe(20);
      expect(balanced.cat_ocasionales).toBe(20);
      expect(balanced.cat_imprevistos).toBe(20);
      const total = Object.values(balanced).reduce((sum, v) => sum + v, 0);
      expect(total).toBe(100);
    });

    it('does nothing if all categories are locked', () => {
      const current = {
        cat_fijos: 40,
        cat_recurrentes: 20,
        cat_ocasionales: 20,
        cat_imprevistos: 10,
      };
      const locked = {
        cat_fijos: true,
        cat_recurrentes: true,
        cat_ocasionales: true,
        cat_imprevistos: true,
      };

      const balanced = autoBalancePercentages(categoryIds, current, locked);
      expect(balanced).toEqual(current);
    });
  });

  describe('DEFAULT_CATEGORY_PERCENTAGES', () => {
    it('sums up to 100%', () => {
      const total = Object.values(DEFAULT_CATEGORY_PERCENTAGES).reduce((sum, v) => sum + v, 0);
      expect(total).toBe(100);
    });
  });
});
