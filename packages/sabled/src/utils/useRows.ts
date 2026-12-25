import { useState } from "react";
import type React from "react";

const PAGE = 100;

/**
 * How many rows of a long list to draw: the first hundred, more as it is
 * scrolled or the keyboard moves on. 10,000 options then open at once.
 */
export function useRows(total: number, active = -1) {
  const [count, setCount] = useState(PAGE);
  if (active + PAGE / 2 > count && count < total) setCount(active + PAGE);
  const partial = count < total;
  return {
    count,
    onScroll: (e: React.UIEvent<HTMLElement>) => {
      const { scrollHeight, scrollTop, clientHeight } = e.currentTarget;
      if (partial && scrollHeight - scrollTop - clientHeight < 800) setCount(count + PAGE);
    },
    /** A screen reader still hears "5 of 10,000" while only some rows exist. */
    position: (i: number) =>
      partial ? { "aria-setsize": total, "aria-posinset": i + 1 } : undefined,
    reset: () => count > PAGE && setCount(PAGE),
  };
}

/** Scrolls only `list` (never the page) until `row` is inside it. `list` is positioned. */
export function showRow(list: HTMLElement, row: HTMLElement) {
  const top = row.offsetTop;
  const bottom = top + row.offsetHeight;
  if (top < list.scrollTop) list.scrollTop = top;
  else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
}
