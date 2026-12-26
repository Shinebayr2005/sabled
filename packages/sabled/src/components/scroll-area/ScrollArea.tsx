import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";
import { cx, merge } from "../../utils/cx";

export type ScrollAreaSlot = "base" | "viewport";

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Height at which it starts to scroll. Without it, size the area with `className`. */
  maxHeight?: number | string;
  /** Which way it scrolls. */
  orientation?: "vertical" | "horizontal" | "both";
  /** `hover` (default) shows the thin scrollbar on hover only; `always` keeps it. */
  scrollbar?: "hover" | "always" | "hidden";
  /** Fade the edges where more content is hidden. On by default. */
  fade?: boolean;
  /** Required when the area holds text a keyboard user must reach: it becomes a named region. */
  "aria-label"?: string;
  /** Called when scrolling reaches an edge. */
  onReachEdge?: (edge: "top" | "bottom" | "start" | "end") => void;
  classNames?: Partial<Record<ScrollAreaSlot, string>>;
  styles?: Partial<Record<ScrollAreaSlot, React.CSSProperties>>;
}

const overflow = {
  vertical: "overflow-y-auto overflow-x-hidden",
  horizontal: "overflow-x-auto overflow-y-hidden",
  both: "overflow-auto",
};

/**
 * A scrolling box with a thin scrollbar and fading edges that show there is
 * more to see. Uses native scrolling, so wheel, touch and keyboard all work.
 */
const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
  (
    {
      maxHeight,
      orientation = "vertical",
      scrollbar = "hover",
      fade = true,
      onReachEdge,
      className,
      classNames,
      styles,
      style,
      children,
      onScroll,
      ...props
    },
    ref,
  ) => {
    const viewport = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => viewport.current!, []);
    const ended = useRef(onReachEdge);
    ended.current = onReachEdge;

    // data-* attributes say which edges have hidden content; the mask in styles.css reads them
    const measure = useCallback(() => {
      const el = viewport.current;
      if (!el) return;
      const { scrollTop, scrollHeight, clientHeight, scrollLeft, scrollWidth, clientWidth } = el;
      const left = Math.abs(scrollLeft); // negative in RTL
      el.dataset.top = String(scrollTop > 1);
      el.dataset.bottom = String(scrollTop + clientHeight < scrollHeight - 1);
      el.dataset.start = String(left > 1);
      el.dataset.end = String(left + clientWidth < scrollWidth - 1);
    }, []);

    useEffect(() => {
      const el = viewport.current;
      if (!el) return;
      measure();
      if (typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      for (const child of Array.from(el.children)) ro.observe(child);
      return () => ro.disconnect();
    }, [measure, children]);

    return (
      <div
        ref={viewport}
        tabIndex={0}
        role={props["aria-label"] ? "region" : undefined}
        data-scrollbar={scrollbar}
        data-fade={fade || undefined}
        data-orientation={orientation}
        className={merge(
          cx(
            "sb sb-scroll-area relative overscroll-contain focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
            overflow[orientation],
          ),
          className,
          classNames?.base,
          classNames?.viewport,
        )}
        style={{
          maxHeight: typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
          ...style,
          ...styles?.base,
          ...styles?.viewport,
        }}
        onScroll={(e) => {
          const before = { ...e.currentTarget.dataset };
          measure();
          const after = e.currentTarget.dataset;
          if (ended.current) {
            if (before.bottom === "true" && after.bottom === "false") ended.current("bottom");
            if (before.top === "true" && after.top === "false") ended.current("top");
            if (before.end === "true" && after.end === "false") ended.current("end");
            if (before.start === "true" && after.start === "false") ended.current("start");
          }
          onScroll?.(e);
        }}
        {...props}
      >
        {children}
      </div>
    );
  },
);
ScrollArea.displayName = "ScrollArea";
export default ScrollArea;
