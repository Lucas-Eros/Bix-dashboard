/**
 * Money is handled as integer cents to avoid floating point drift. This guards the sum
 * against leaving the safe integer range.
 */
export function sumCents(values: Iterable<number>): number {
  let total = 0;
  for (const value of values) {
    total += value;
  }
  if (!Number.isSafeInteger(total)) {
    throw new RangeError("Monetary total exceeds the safe integer range");
  }
  return total;
}
