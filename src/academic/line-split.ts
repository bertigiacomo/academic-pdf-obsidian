// Where a block made of lines is cut across pages.

/**
 * Where to cut a block of `total` lines when the first `fit` lines fit.
 * Returns the number of lines that go first, or null for no split.
 * Pure: the rule shared by code, algorithms and text.
 */
export function chooseLineSplit(total: number, fit: number, min: number, force: boolean): number | null {
  if (total < 2) return null;
  let n = Math.min(fit, total - 1);
  if (!force) {
    if (n < min) return null;
    if (total - n < min) n = total - min;
    if (n < min) return null;
    return n;
  }
  // Forced (block taller than a page, alone on it): always progress.
  if (total - n < min && total - min >= 1) n = Math.min(n, total - min);
  return Math.max(1, n);
}
