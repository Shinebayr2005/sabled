import { useEffect, useRef } from "react";
import { useLatest } from "./useLatest";
import { useReducedMotion } from "./useMediaQuery";

/**
 * Calls `notify(true)` once an overlay's opening motion has ended and
 * `notify(false)` once it has left. An overlay closed halfway through its
 * opening still reports `false`, so a form can always be reset there.
 */
export function useAfterOpenChange(
  open: boolean,
  /** False once the closing motion has ended. */
  mounted: boolean,
  enterMs: number,
  notify?: (open: boolean) => void,
) {
  const latest = useLatest(notify);
  const ms = useReducedMotion() ? 0 : enterMs;
  const state = useRef<"closed" | "opening" | "open">("closed");
  useEffect(() => {
    if (open) {
      if (state.current === "open") return;
      state.current = "opening";
      const timer = window.setTimeout(() => {
        state.current = "open";
        latest.current?.(true);
      }, ms);
      return () => window.clearTimeout(timer);
    }
    if (mounted || state.current === "closed") return;
    state.current = "closed";
    latest.current?.(false);
  }, [open, mounted, ms, latest]);
}
