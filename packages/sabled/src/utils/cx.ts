/** Join class names; anything that isn't a non-empty string (false, 0, null) is skipped. */
export const cx = (...parts: unknown[]) =>
  parts.filter((p): p is string => typeof p === "string" && p !== "").join(" ");
