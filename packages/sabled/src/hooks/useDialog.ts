import { useEffect, useState, type RefObject } from "react";
import { usePresence } from "./usePresence";
import { useFocusTrap, topTrap } from "./useFocusTrap";
import { useLatest } from "./useLatest";
import { useReducedMotion } from "./useMediaQuery";
import { lockScroll, unlockScroll } from "../utils/scrollLock";

export function useDialog(
  panel: RefObject<HTMLElement | null>,
  open: boolean,
  duration: number,
  escape: boolean,
  close: () => void,
) {
  const reduced = useReducedMotion();
  const { mounted } = usePresence(open, reduced ? 0 : duration);
  const [entered, setEntered] = useState(false);
  if (!open && entered) setEntered(false);
  const latest = useLatest(close);
  useFocusTrap(panel, open);
  useEffect(() => {
    if (!open) return;
    lockScroll();
    let frame = 0;
    if (!reduced)
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setEntered(true));
      });
    const onKey = (e: KeyboardEvent) => {
      if (
        escape &&
        e.key === "Escape" &&
        !e.defaultPrevented &&
        !e.isComposing &&
        topTrap(panel.current)
      ) {
        e.preventDefault();
        latest.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      unlockScroll();
    };
  }, [open, escape, latest, panel, reduced]);
  return { mounted, shown: open && (entered || reduced) };
}
