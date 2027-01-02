import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import { flushSync } from "react-dom";
import { useLatest } from "../../hooks/useLatest";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Rows drawn above and below those in view, and how few may be left before more are drawn. */
const OVERSCAN = 10;
const SLACK = 4;
/** Assumed height of the box until it is laid out (its default max height). */
const VIEW = 480;

interface Sizes {
  /** Height of an ordinary row. */
  usual: number;
  measured: boolean;
  /** Rows of another height, by key, so sorting doesn't mix them up. */
  other: Map<string, number>;
}

const scrollTo = (el: HTMLElement, top: number) => {
  el.scrollTop = top;
};
const bodyOf = (box: HTMLElement | null) => box?.querySelector("tbody") ?? null;
const indexOf = (row: Element | null | undefined) =>
  Number(row?.getAttribute("aria-rowindex") ?? 0) - 2; // the header is row 1

/**
 * Which rows of a long table to draw, and the empty space above and below them.
 * Rows may have any height: those drawn are measured, the rest are taken to be
 * as high as most. Drawn rows are found by their `aria-rowindex`.
 */
export function useVirtualRows(
  on: boolean,
  keys: string[],
  box: React.RefObject<HTMLElement | null>,
  compact: boolean,
) {
  const count = keys.length;
  const [range, setRange] = useState({ from: 0, to: 30 });
  const [sizes, setSizes] = useState<Sizes>(() => ({
    usual: compact ? 33 : 45,
    measured: false,
    other: new Map(),
  }));

  // tops of all rows, only when some differ from the rest
  const tops = useMemo(() => {
    if (!on || !sizes.other.size) return null;
    const list = new Float64Array(keys.length + 1);
    for (let i = 0; i < keys.length; i++)
      list[i + 1] = list[i] + (sizes.other.get(keys[i]) ?? sizes.usual);
    return list;
  }, [on, keys, sizes]);
  const topOf = (i: number) => (tops ? tops[i] : i * sizes.usual);
  const rowAt = (y: number) => {
    let low = 0;
    let high = count - 1;
    if (!tops) return Math.max(0, Math.min(high, Math.floor(y / sizes.usual)));
    while (low < high) {
      const middle = (low + high) >> 1;
      if (tops[middle + 1] <= y) low = middle + 1;
      else high = middle;
    }
    return low;
  };

  // Where the box was, and a row that must stay in place while others are drawn above it.
  const anchor = useRef<{ row?: Element; top: number; scroll: number; end: boolean } | null>(null);
  const contentTop = (row: Element, el: HTMLElement) =>
    row.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop;

  const update = () => {
    const el = box.current;
    const body = bodyOf(el);
    if (!on || !el || !body || !count) return;
    const first = rowAt(el.scrollTop);
    const last = rowAt(el.scrollTop + (el.clientHeight || VIEW));
    if (
      first - range.from >= Math.min(SLACK, first) &&
      range.to - 1 - last >= Math.min(SLACK, count - 1 - last) &&
      range.to - range.from <= last - first + 1 + OVERSCAN * 4
    )
      return;
    const from = Math.max(0, first - OVERSCAN);
    const to = Math.min(count, last + 1 + OVERSCAN);
    const rows = [...body.children];
    const row = rows.find((r) => indexOf(r) === first);
    anchor.current = {
      row,
      top: row ? contentTop(row, el) : 0,
      scroll: el.scrollTop,
      end:
        el.scrollHeight > el.clientHeight && el.scrollTop + el.clientHeight >= el.scrollHeight - 1,
    };
    // A focused row that leaves would drop the focus on the page.
    const focused = rows.find((r) => r.contains(document.activeElement));
    if (focused) {
      const own = focused.hasAttribute("aria-rowindex") ? focused : focused.previousElementSibling;
      const i = indexOf(own);
      if (i < from || i >= to) el.focus({ preventScroll: true });
    }
    setRange({ from, to });
  };

  const measure = () => {
    const body = bodyOf(box.current);
    if (!on || !body) return;
    const found: Array<[string, number]> = [];
    let key: string | undefined;
    let top = 0;
    const close = (bottom: number) => {
      if (key !== undefined && bottom > top) found.push([key, bottom - top]);
    };
    for (const row of body.children) {
      const own = row.hasAttribute("aria-rowindex");
      // details belong to the row above them
      if (!own && !row.hasAttribute("data-spacer")) continue;
      const at = row.getBoundingClientRect().top;
      close(at);
      key = own ? keys[indexOf(row)] : undefined;
      top = at;
    }
    close(body.getBoundingClientRect().bottom);
    if (!found.length) return;
    setSizes((prev) => {
      let { usual } = prev;
      if (!prev.measured) {
        const heights = found.map(([, h]) => h).sort((a, b) => a - b);
        usual = heights[heights.length >> 1];
      }
      let other: Map<string, number> | undefined;
      for (const [k, h] of found) {
        if (Math.abs((prev.other.get(k) ?? usual) - h) < 0.5) continue;
        other ??= new Map(prev.other);
        if (Math.abs(h - usual) < 0.5) other.delete(k);
        else other.set(k, h);
      }
      return other || !prev.measured ? { usual, measured: true, other: other ?? prev.other } : prev;
    });
  };

  const latest = useLatest({ update, measure });

  useIsomorphicLayoutEffect(() => {
    if (!on) return;
    const el = box.current;
    const kept = anchor.current;
    anchor.current = null;
    if (el && kept) {
      // Safari also shortens the scroll while the rows are being swapped
      const moved = kept.row?.isConnected ? contentTop(kept.row, el) - kept.top : 0;
      // the very end stays the end, however high its rows turn out to be
      const top = kept.end ? el.scrollHeight - el.clientHeight : kept.scroll + moved;
      if (Math.abs(top - el.scrollTop) >= 0.5) scrollTo(el, top);
    }
    latest.current.measure();
  }, [on, range, keys, box, latest]);

  // other heights, more or fewer rows
  useIsomorphicLayoutEffect(() => latest.current.update(), [on, count, sizes, latest]);

  // a resized box, rewrapped text, details that open
  useEffect(() => {
    const el = box.current;
    if (!on || !el || typeof ResizeObserver === "undefined") return;
    let frame = 0;
    // Drawn in one go, like a scroll: when the box scrolled on between the two,
    // the rows' old place was put back and the scroll was lost. Not in the
    // observer itself, which warns when what it watches changes size there.
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        flushSync(() => {
          latest.current.measure();
          latest.current.update();
        }),
      );
    });
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [on, box, latest]);

  // at once, so the box cannot scroll on between the two
  const onScroll = () => flushSync(update);
  if (!on) return { from: 0, to: count, above: 0, below: 0, onScroll: undefined };
  const to = Math.min(range.to, count);
  // fewer rows than before: the last ones, until the box has scrolled back
  const from = Math.min(range.from, Math.max(0, to - (range.to - range.from)));
  return { from, to, above: topOf(from), below: topOf(count) - topOf(to), onScroll };
}
