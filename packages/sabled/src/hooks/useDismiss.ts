import { RefObject, useEffect } from "react";
import { useLatest } from "./useLatest";

/**
 * Close a floating element on Escape or on a pointer press outside `refs`.
 * Escape is handled in the capture phase and stops there, so a popover inside
 * a Modal closes without closing the Modal too.
 */
export function useDismiss(
  open: boolean,
  refs: RefObject<HTMLElement | null>[],
  onDismiss: (reason: "escape" | "outside") => void,
) {
  const cb = useLatest(onDismiss);
  const refsRef = useLatest(refs);

  useEffect(() => {
    if (!open) return;
    const inside = (target: EventTarget | null) =>
      refsRef.current.some((r) => r.current?.contains(target as Node));

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      cb.current("escape");
    };
    const onPointer = (e: PointerEvent) => {
      if (!inside(e.target)) cb.current("outside");
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onPointer, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onPointer, true);
    };
  }, [open, cb, refsRef]);
}
