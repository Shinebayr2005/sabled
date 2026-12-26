import { useRef, useState } from "react";
import type React from "react";
import { useIsomorphicLayoutEffect } from "../hooks/useFloating";

const PAGE = 100;
const START = { from: 0, to: PAGE };

/**
 * Which rows of a long list to draw: the first hundred, more as it is scrolled
 * or the keyboard moves on, and only those around the target when the keyboard
 * jumps (End, or up from the first row). 10,000 options then open, and reach
 * their end, at once. `list` needs `[overflow-anchor:none]`.
 */
export function useRows(total: number, active: number, list: React.RefObject<HTMLElement | null>) {
  const [drawn, setDrawn] = useState(START);
  const [lastTotal, setLastTotal] = useState(total);
  let { from, to } = drawn;
  if (total !== lastTotal) {
    setLastTotal(total);
    // a search left fewer rows; more rows only join at the end
    if (total < lastTotal && from) ({ from, to } = START);
  }
  if (active >= 0) {
    if (active < from - 1 || active > to) {
      from = Math.max(0, active - PAGE / 2);
      to = active + PAGE / 2;
    } else {
      if (from && active - PAGE / 2 < from) from = Math.max(0, active - PAGE);
      if (to < total && active + PAGE / 2 > to) to = active + PAGE;
    }
  }
  if (from !== drawn.from || to !== drawn.to) setDrawn({ from, to });

  // Rows added above must not push the ones in view down.
  const first = useRef<{ row: HTMLElement; top: number } | null>(null);
  useIsomorphicLayoutEffect(() => {
    const box = list.current;
    const before = first.current;
    if (box && before && box.contains(before.row)) scrollBy(box, before.row.offsetTop - before.top);
    const row = from ? box?.querySelector<HTMLElement>("[role=option]") : null;
    first.current = row ? { row, top: row.offsetTop } : null;
  }, [from, list]);

  const partial = from > 0 || to < total;
  return {
    from,
    to,
    onScroll: (e: React.UIEvent<HTMLElement>) => {
      const { scrollHeight, scrollTop, clientHeight } = e.currentTarget;
      if (to < total && scrollHeight - scrollTop - clientHeight < 800)
        setDrawn({ from, to: to + PAGE });
      else if (from && scrollTop < 800) setDrawn({ from: Math.max(0, from - PAGE), to });
    },
    /** A screen reader still hears "5 of 10,000" while only some rows exist. */
    position: (i: number) =>
      partial ? { "aria-setsize": total, "aria-posinset": i + 1 } : undefined,
    reset: () => drawn !== START && setDrawn(START),
  };
}

const scrollBy = (box: HTMLElement, by: number) => {
  box.scrollTop += by;
};

/** Scrolls only `list` (never the page) until `row` is inside it. `list` is positioned. */
export function showRow(list: HTMLElement, row: HTMLElement) {
  const top = row.offsetTop;
  const bottom = top + row.offsetHeight;
  if (top < list.scrollTop) list.scrollTop = top;
  else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
}
