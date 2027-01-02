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
    // Only manage sides without explicit user padding. The adornments sit at the
    // inline start and end, so right to left they swap sides, and so does this.
    const isRtl = () => getComputedStyle(el).direction === "rtl";
    const mirrored = isRtl();
    const { paddingLeft, paddingRight, paddingInlineStart, paddingInlineEnd } = el.style;
    const before =
      paddingInlineStart || (mirrored ? paddingRight : paddingLeft) ? null : start.current;
    const after = paddingInlineEnd || (mirrored ? paddingLeft : paddingRight) ? null : end.current;
    // From the field's edge to the far side of the adornment.
    const reach = (node: HTMLElement, fromLeft: boolean) =>
      fromLeft
        ? node.offsetLeft + node.offsetWidth
        : (node.offsetParent?.clientWidth ?? 0) - node.offsetLeft;
    const update = () => {
      const rtl = isRtl(); // an app can switch language while the field is open
      if (before?.offsetParent)
        el.style.setProperty("padding-inline-start", `${reach(before, !rtl) + GAP}px`);
      if (after?.offsetParent)
        el.style.setProperty("padding-inline-end", `${reach(after, rtl) + GAP}px`);
    };
    update();
    const ro = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
    for (const node of [before, after, el]) if (node) ro?.observe(node);
    return () => {
      ro?.disconnect();
      if (before) el.style.removeProperty("padding-inline-start");
      if (after) el.style.removeProperty("padding-inline-end");
    };
  }, deps);
}
