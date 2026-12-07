/**
 * Distribute a total of 100 points evenly across all given question IDs,
 * ensuring the sum of all weights is EXACTLY 100.00 without floating-point rounding errors.
 */
export function distributeWeightsToTotal100(
  questionIds: string[] | Set<string>
): Record<string, number> {
  const ids = Array.isArray(questionIds) ? questionIds : Array.from(questionIds);
  const count = ids.length;

  if (count === 0) return {};
  if (count === 1) return { [ids[0]]: 100 };

  // Calculate base weight in cents (100.00 * 100 = 10000 cents)
  const totalCents = 10000;
  const baseCents = Math.floor(totalCents / count);
  const remainderCents = totalCents % count;

  const result: Record<string, number> = {};
  ids.forEach((id, idx) => {
    // Distribute remainder cents to the first remainderCents questions
    const cents = baseCents + (idx < remainderCents ? 1 : 0);
    result[id] = Number((cents / 100).toFixed(2));
  });

  return result;
}

/**
 * Calculate the total sum of weights for selected questions rounded to 2 decimal places.
 */
export function calculateTotalWeight(
  selectedIds: Set<string> | string[],
  weights: Record<string, number>
): number {
  const ids = Array.isArray(selectedIds) ? selectedIds : Array.from(selectedIds);
  const sum = ids.reduce((acc, id) => acc + (weights[id] ?? 0), 0);
  return Number(sum.toFixed(2));
}
