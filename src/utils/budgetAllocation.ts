/**
 * Budget Allocation & Category Percentage Utilities — KOPAR
 * Pure functions for proportional distribution, lock constraints, and auto-balancing to 100%.
 */

export const DEFAULT_CATEGORY_PERCENTAGES: Record<string, number> = {
  cat_fijos: 50,
  cat_recurrentes: 20,
  cat_ocasionales: 20,
  cat_imprevistos: 10,
};

/**
 * Adjusts a category's percentage while respecting locked categories and distributing
 * the resulting delta proportionally across other unlocked categories.
 */
export function adjustCategoryPercentage(
  categoryIds: string[],
  currentPercentages: Record<string, number>,
  lockedCategoryIds: Record<string, boolean>,
  categoryId: string,
  value: number
): Record<string, number> {
  // Guard: ignore changes on a locked category
  if (lockedCategoryIds[categoryId]) return currentPercentages;

  // Sum of locked percentages (immutable)
  const lockedSum = categoryIds
    .filter((k) => lockedCategoryIds[k])
    .reduce((acc, k) => acc + (currentPercentages[k] || 0), 0);

  // Available headroom for all unlocked categories combined
  const maxUnlockedTotal = Math.max(0, 100 - lockedSum);

  // Clamp the incoming value within what's available
  const clamped = Math.max(0, Math.min(maxUnlockedTotal, isNaN(value) ? 0 : Math.round(value)));

  const delta = clamped - (currentPercentages[categoryId] || 0);
  if (delta === 0) return currentPercentages;

  // Other unlocked categories that must absorb the delta
  const otherUnlocked = categoryIds.filter(
    (k) => k !== categoryId && !lockedCategoryIds[k]
  );

  if (otherUnlocked.length === 0) {
    // No other unlocked category → only allow if it keeps the total intact
    return { ...currentPercentages, [categoryId]: clamped };
  }

  const sumOther = otherUnlocked.reduce((acc, k) => acc + (currentPercentages[k] || 0), 0);
  const newPercentages: Record<string, number> = { ...currentPercentages, [categoryId]: clamped };
  const targetOther = maxUnlockedTotal - clamped;

  if (sumOther === 0) {
    // Distribute remaining headroom evenly among other unlocked categories
    const share = Math.floor(targetOther / otherUnlocked.length);
    let remainder = targetOther % otherUnlocked.length;
    otherUnlocked.forEach((k) => {
      const extra = remainder > 0 ? 1 : 0;
      newPercentages[k] = share + extra;
      if (remainder > 0) remainder--;
    });
  } else {
    // Distribute -delta proportionally based on current ratios
    let accumulated = 0;
    otherUnlocked.forEach((k, idx) => {
      if (idx === otherUnlocked.length - 1) {
        // Last one absorbs any rounding residue to guarantee sum === maxUnlockedTotal
        newPercentages[k] = Math.max(0, targetOther - accumulated);
      } else {
        const ratio = (currentPercentages[k] || 0) / sumOther;
        const assigned = Math.round(ratio * -delta);
        const nextVal = Math.max(0, Math.min(targetOther - accumulated, (currentPercentages[k] || 0) + assigned));
        newPercentages[k] = nextVal;
        accumulated += nextVal;
      }
    });
  }

  return newPercentages;
}

/**
 * Rebalances percentages to exactly 100% across unlocked categories,
 * preserving locked category percentages without changes.
 */
export function autoBalancePercentages(
  categoryIds: string[],
  currentPercentages: Record<string, number>,
  lockedCategoryIds: Record<string, boolean>
): Record<string, number> {
  if (categoryIds.length === 0) return currentPercentages;

  // Identify locked vs unlocked categories
  const lockedKeys = categoryIds.filter((k) => lockedCategoryIds[k]);
  const unlockedKeys = categoryIds.filter((k) => !lockedCategoryIds[k]);

  // If all are locked or none unlocked, we cannot adjust unlocked categories
  if (unlockedKeys.length === 0) {
    return currentPercentages;
  }

  // Calculate sum of locked percentages
  const lockedSum = lockedKeys.reduce((acc, k) => acc + (currentPercentages[k] || 0), 0);
  const targetUnlockedTotal = Math.max(0, 100 - lockedSum);

  const newPercentages: Record<string, number> = { ...currentPercentages };

  // Sum of currently assigned percentages to unlocked categories
  const currentUnlockedSum = unlockedKeys.reduce((acc, k) => acc + (currentPercentages[k] || 0), 0);

  if (currentUnlockedSum === 0 || targetUnlockedTotal === 0) {
    // Distribute evenly among unlocked categories
    const baseShare = Math.floor(targetUnlockedTotal / unlockedKeys.length);
    let remainder = targetUnlockedTotal % unlockedKeys.length;

    unlockedKeys.forEach((key) => {
      const extra = remainder > 0 ? 1 : 0;
      newPercentages[key] = baseShare + extra;
      if (remainder > 0) remainder--;
    });
  } else {
    // Distribute proportionally based on current non-zero ratios
    let accumulated = 0;
    unlockedKeys.forEach((key, index) => {
      if (index === unlockedKeys.length - 1) {
        newPercentages[key] = Math.max(0, targetUnlockedTotal - accumulated);
      } else {
        const ratio = (currentPercentages[key] || 0) / currentUnlockedSum;
        const assigned = Math.round(ratio * targetUnlockedTotal);
        newPercentages[key] = assigned;
        accumulated += assigned;
      }
    });
  }

  return newPercentages;
}
