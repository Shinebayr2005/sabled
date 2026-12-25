import type React from "react";

/**
 * Text placed straight in a flex row cannot get narrower than its longest
 * word. A very long word (a URL, a file name) gets its own box so it wraps;
 * ordinary text stays a direct child, so the DOM does not change.
 */
export const breakable = (node: React.ReactNode): React.ReactNode =>
  typeof node === "string" && /\S{25}/.test(node) ? <span className="min-w-0">{node}</span> : node;
