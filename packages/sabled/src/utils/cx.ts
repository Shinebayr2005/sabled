/** Join class names; anything that isn't a non-empty string (false, 0, null) is skipped. */
export const cx = (...parts: unknown[]) =>
  parts.filter((p): p is string => typeof p === "string" && p !== "").join(" ");

/**
 * "w-full" for a full-width field, unless the caller's classes already set a
 * width ("w-72"): both on one element would let stylesheet order decide.
 */
export const fullWidthClass = (fullWidth: boolean, ...classes: unknown[]) =>
  fullWidth && !classes.some((c) => typeof c === "string" && /(^|\s)w-/.test(c)) ? "w-full" : "";
