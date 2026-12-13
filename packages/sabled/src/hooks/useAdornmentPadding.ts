import { useEffect, useLayoutEffect, type RefObject } from "react";

// useLayoutEffect warns during server rendering; it only matters in the browser.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Gap between an adornment and the text, in px. */
const GAP = 8;

function pad(field: HTMLElement, start: HTMLElement | null, end: HTMLElement | null) {
  field.style.paddingLeft = start ? `${start.offsetLeft + start.offsetWidth + GAP}px` : "";
  const parent = end?.offsetParent as HTMLElement | null;
  field.style.paddingRight = end && parent ? `${parent.clientWidth - end.offsetLeft + GAP}px` : "";
}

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
    if (!el) return;
    const update = () => pad(el, start.current, end.current);
    update();
    if (!start.current && !end.current) return;
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    for (const node of [start.current, end.current, el]) if (node) ro.observe(node);
    return () => ro.disconnect();
  }, deps);
}
