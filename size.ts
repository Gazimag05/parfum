/**
 * Sizes of three kinds in one number, so that a list sorted by it keeps each
 * kind together: millilitres as they are, grams from 10 000, pieces from
 * 20 000, and 30 000 for goods sold without a stated size.
 */
export type Unit = "ml" | "g" | "pcs" | "none";
const BASE = 10_000;
export const NO_SIZE = 3 * BASE;

export function sizeOf(code: number): { n: number; unit: Unit } {
  if (code >= NO_SIZE) return { n: 0, unit: "none" };
  if (code >= 2 * BASE) return { n: code - 2 * BASE, unit: "pcs" };
  if (code >= BASE)
    return { n: Math.round((code - BASE) * 100) / 100, unit: "g" };
  return { n: code, unit: "ml" };
}

export function readSize(n: number, unit: string): number {
  const u = unit.toLowerCase();
  if (/^(?:us\s*)?(?:fl\.?\s*oz\.?|fluid ounces?)$/.test(u))
    return Math.round(n * 29.5735295625 * 100) / 100;
  if (/^(мл|ml|милл)/.test(u)) return n;
  if (/^[гg]/.test(u)) return BASE + n;
  return 2 * BASE + n;
}
