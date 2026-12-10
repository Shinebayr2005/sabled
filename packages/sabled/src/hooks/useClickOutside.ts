import { useEffect, useRef, type RefObject } from "react";
import { useLatest } from "./useLatest";

/** Calls `handler` on a pointer press outside the returned ref's element (and `also`). */
export function useClickOutside<T extends HTMLElement = HTMLElement>(
  handler: (e: PointerEvent) => void,
  also: RefObject<HTMLElement | null>[] = [],
) {
  const ref = useRef<T>(null);
  const cb = useLatest(handler);
  const extra = useLatest(also);
  useEffect(() => {
    const on = (e: PointerEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || extra.current.some((r) => r.current?.contains(t))) return;
      cb.current(e);
    };
    document.addEventListener("pointerdown", on, true);
    return () => document.removeEventListener("pointerdown", on, true);
  }, [cb, extra]);
  return ref;
}
