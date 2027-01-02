import "../../styles/base.css";
import "./styles.css";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { merge } from "../../utils/cx";

export interface VirtualListHandle {
  /** Scroll so the item at `index` is visible. */
  scrollToIndex: (index: number, align?: "start" | "center" | "end") => void;
  /** The scrolling element. */
  element: HTMLDivElement | null;
}

export interface VirtualListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  classNames?: Partial<Record<"base" | "content" | "item", string>>;
  styles?: Partial<Record<"base" | "content" | "item", React.CSSProperties>>;
  /** Number of items. */
  count: number;
  /** Renders one item. */
  children: (index: number) => React.ReactNode;
  /** Item height in px, or an estimate per index. Real heights are measured as items render. Default 40. */
  itemHeight?: number | ((index: number) => number);
  /** Height of the scroll box (px or CSS). Default 400. */
  height?: number | string;
  /** Extra items rendered above and below the visible ones. Default 6. */
  overscan?: number;
  /** Stable key per index. Default the index. */
  getKey?: (index: number) => React.Key;
  /** Gap between items in px. */
  gap?: number;
  /** Called when the last item comes into view (for loading more). */
  onEndReached?: () => void;
}

/**
 * Renders only the items in view, so lists of 100,000 rows stay fast. Items
 * can have any height: they are measured as they render. The box is a
 * focusable list, so the keyboard can scroll it.
 */
const VirtualList = forwardRef<VirtualListHandle, VirtualListProps>(
  (
    {
      count,
      children,
      itemHeight = 40,
      height = 400,
      overscan = 6,
      getKey,
      gap = 0,
      onEndReached,
      className,
      classNames,
      styles,
      style,
      onScroll,
      ...props
    },
    ref,
  ) => {
    const box = useRef<HTMLDivElement>(null);
    const [scrollTop, setScrollTop] = useState(0);
    const [viewport, setViewport] = useState(typeof height === "number" ? height : 400);
    const [measured, setMeasured] = useState<Map<number, number>>(() => new Map());
    const estimate = useCallback(
      (i: number) =>
        measured.get(i) ?? (typeof itemHeight === "function" ? itemHeight(i) : itemHeight),
      [measured, itemHeight],
    );
    // prefix sums of item tops
    const offsets = useMemo(() => {
      const o = new Float64Array(count + 1);
      for (let i = 0; i < count; i++) o[i + 1] = o[i] + estimate(i) + (i < count - 1 ? gap : 0);
      return o;
    }, [count, estimate, gap]);
    const total = offsets[count];
    const find = (y: number) => {
      let lo = 0;
      let hi = count;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (offsets[mid + 1] <= y) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    };
    const first = Math.max(0, find(scrollTop) - overscan);
    const last = Math.min(count - 1, find(scrollTop + viewport) + overscan);

    useLayoutEffect(() => {
      const el = box.current;
      if (!el || typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(() => setViewport(el.clientHeight));
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    // measure rendered items
    const observer = useMemo(
      () =>
        typeof ResizeObserver === "undefined"
          ? null
          : new ResizeObserver((entries) => {
              setMeasured((prev) => {
                let next: Map<number, number> | null = null;
                for (const e of entries) {
                  const i = Number((e.target as HTMLElement).dataset.index);
                  const h = (e.target as HTMLElement).offsetHeight;
                  if (h && prev.get(i) !== h) (next ??= new Map(prev)).set(i, h);
                }
                return next ?? prev;
              });
            }),
      [],
    );
    useLayoutEffect(() => () => observer?.disconnect(), [observer]);
    const measure = useCallback(
      (el: HTMLDivElement | null) => {
        if (el && observer) observer.observe(el);
      },
      [observer],
    );

    const ended = useRef(false);
    useLayoutEffect(() => {
      if (!onEndReached || !count) return;
      const atEnd = last >= count - 1;
      if (atEnd && !ended.current) onEndReached();
      ended.current = atEnd;
    }, [last, count, onEndReached]);

    useImperativeHandle(
      ref,
      () => ({
        element: box.current,
        scrollToIndex: (index, align = "start") => {
          const el = box.current;
          if (!el) return;
          const i = Math.max(0, Math.min(count - 1, index));
          const top = offsets[i];
          const h = offsets[i + 1] - top;
          const y =
            align === "start"
              ? top
              : align === "end"
                ? top + h - el.clientHeight
                : top + h / 2 - el.clientHeight / 2;
          el.scrollTop = Math.max(0, y);
        },
      }),
      [offsets, count],
    );

    const rows: React.ReactNode[] = [];
    for (let i = first; i <= last && count > 0; i++) {
      rows.push(
        <div
          key={getKey ? getKey(i) : i}
          ref={measure}
          data-index={i}
          role="listitem"
          aria-posinset={i + 1}
          aria-setsize={count}
          className={classNames?.item}
          style={{ position: "absolute", top: offsets[i], left: 0, right: 0, ...styles?.item }}
        >
          {children(i)}
        </div>,
      );
    }
    return (
      <div
        ref={box}
        role="list"
        // a scrollable region must be reachable by keyboard
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={merge(
          "sb sb-virtual-list relative overflow-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
          className,
          classNames?.base,
        )}
        style={{ height, ...style, ...styles?.base }}
        onScroll={(e) => {
          setScrollTop(e.currentTarget.scrollTop);
          onScroll?.(e);
        }}
        {...props}
      >
        <div
          className={classNames?.content}
          style={{ height: total, position: "relative", ...styles?.content }}
        >
          {rows}
        </div>
      </div>
    );
  },
);
VirtualList.displayName = "VirtualList";
export default VirtualList;
