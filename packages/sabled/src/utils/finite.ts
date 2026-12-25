/**
 * `n`, or `fallback` when it is NaN or infinite. Numbers often come from 0 / 0 or
 * a failed parse; a component then shows its empty state, never "NaN".
 */
export const finite = (n: number | null | undefined, fallback = 0) =>
  Number.isFinite(n) ? (n as number) : fallback;

/** A step that can be divided by: above zero, else `fallback`. */
export const stepOf = (n: number, fallback = 1) => (n > 0 && n < Infinity ? n : fallback);

/** How far `value` is between `min` and `max`, 0 to 1. */
export const fractionOf = (value: number, min: number, max: number) =>
  Math.min(1, Math.max(0, (value - min) / (max - min || 1)));
