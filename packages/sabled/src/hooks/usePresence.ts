import { useEffect, useState } from "react";

/** How long floating panels take to leave (matches `sb-float-out` in base.css). */
export const EXIT_MS = 120;

/**
 * Keeps an element mounted for `exitMs` after `open` turns false, so it can
 * play a leave animation. `state` goes on the element as `data-state`
 * ("open" | "closed"); base.css animates `.sb-float` from it.
 */
export function usePresence(open: boolean, exitMs = EXIT_MS) {
  const [present, setPresent] = useState(open);
  // opening shows at once (adjusting state during render, no extra frame)
  if (open && !present) setPresent(true);

  // with reduced motion (or no exit time) it unmounts at once
  const instant =
    exitMs <= 0 ||
    (typeof window !== "undefined" &&
      !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  if (!open && present && instant) setPresent(false);

  useEffect(() => {
    if (open || !present || instant) return;
    const t = window.setTimeout(() => setPresent(false), exitMs);
    return () => window.clearTimeout(t);
  }, [open, present, exitMs, instant]);

  return {
    mounted: open || (present && !instant),
    state: open ? ("open" as const) : ("closed" as const),
  };
}
