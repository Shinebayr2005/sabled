import type { RefObject } from "react";
import { useIsomorphicLayoutEffect } from "./useFloating";

/**
 * A focused button that turns disabled (Next on the last page) loses the
 * keyboard: the next Tab starts from the top of the page. Hands the focus to
 * `next` in the same commit, before the browser lets go of it.
 */
export function useKeepFocus(
  root: RefObject<HTMLElement | null>,
  next: (lost: HTMLButtonElement) => HTMLElement | null | undefined,
) {
  useIsomorphicLayoutEffect(() => {
    const lost = document.activeElement;
    if (lost instanceof HTMLButtonElement && lost.disabled && root.current?.contains(lost))
      next(lost)?.focus({ preventScroll: true });
  });
}
