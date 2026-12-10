import { useCallback, useSyncExternalStore } from "react";

/**
 * Whether a media query matches, kept in sync. `serverValue` is used while
 * rendering on the server (default false).
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      if (typeof window === "undefined" || !window.matchMedia) return () => {};
      const m = window.matchMedia(query);
      m.addEventListener?.("change", cb);
      return () => m.removeEventListener?.("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () =>
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia(query).matches
        : serverValue,
    () => serverValue,
  );
}

/** True when the user asked for less motion. */
export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");
