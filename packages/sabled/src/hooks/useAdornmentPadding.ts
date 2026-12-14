import { useEffect, useLayoutEffect, type RefObject } from "react";

// useLayoutEffect warns during server rendering; it only matters in the browser.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Gap between an adornment and the text, in px. */
const GAP = 8;

/**
 * Pads a field so its text starts after the start adornment and stops before
 * the end one, whatever their width (an icon, "https://", a unit, buttons).
 * The size's padding class (pl-10...) stays as the server-rendered fallback;
 * this replaces it with the measured width once the field is in the page.
 */
export function useAdornmentPadding(
  field: RefObject<HTMLElement | null>,
  start: RefObject<HTMLElement | null>,
  end: RefObject<HTMLElement | null>,
  deps: unknown[],
) {
  useIsoLayoutEffect(() => {
    const el = field.current;
    if (!el || (!start.current && !end.current)) return;
    // Only manage sides without explicit user padding.
    const left = el.style.paddingLeft ? null : start.current;
    const right = el.style.paddingRight ? null : end.current;
    const update = () => {
      if (left)
        el.style.setProperty("padding-left", `${left.offsetLeft + left.offsetWidth + GAP}px`);
      const parent = right?.offsetParent;
      if (right && parent)
        el.style.setProperty("padding-right", `${parent.clientWidth - right.offsetLeft + GAP}px`);
    };
    update();
    const ro = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
    for (const node of [left, right, el]) if (node) ro?.observe(node);
    return () => {
      ro?.disconnect();
      if (left) el.style.removeProperty("padding-left");
      if (right) el.style.removeProperty("padding-right");
    };
  }, deps);
}
