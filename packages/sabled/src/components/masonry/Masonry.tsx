import "../../styles/base.css";
import "./styles.css";
import React, {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { merge } from "../../utils/cx";

export interface MasonryProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Number of columns, or a map from minimum container width (px) to columns, e.g. { 0: 1, 480: 2, 768: 3 }. Default { 0: 1, 480: 2, 768: 3, 1024: 4 }. */
  columns?: number | Record<number, number>;
  /** Gap in px. Default 16. */
  gap?: number;
}

const pickColumns = (c: MasonryProps["columns"], width: number) => {
  if (typeof c === "number") return Math.max(1, c);
  const steps = Object.entries(c ?? { 0: 1, 480: 2, 768: 3, 1024: 4 })
    .map(([w, n]) => [Number(w), n] as const)
    .sort((a, b) => a[0] - b[0]);
  let n = steps[0]?.[1] ?? 1;
  for (const [w, cols] of steps) if (width >= w) n = cols;
  return Math.max(1, n);
};

/**
 * Packs cards of different heights into columns, each one going to the
 * shortest column. Reading and tab order stay in the original order.
 */
const Masonry = forwardRef<HTMLDivElement, MasonryProps>(
  ({ children, columns, gap = 16, className, style, ...props }, ref) => {
    const box = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => box.current!, []);
    const items = React.Children.toArray(children);
    const [width, setWidth] = useState(0);
    const [heights, setHeights] = useState<number[]>([]);
    const cols = pickColumns(columns, width || 1024);

    useLayoutEffect(() => {
      const el = box.current;
      if (!el || typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(() => {
        setWidth(el.clientWidth);
        const hs = Array.from(el.querySelectorAll<HTMLElement>(":scope > [data-masonry-item]")).map(
          (n) => n.offsetHeight,
        );
        setHeights((prev) =>
          prev.length === hs.length && prev.every((h, i) => h === hs[i]) ? prev : hs,
        );
      });
      ro.observe(el);
      el.querySelectorAll(":scope > [data-masonry-item]").forEach((n) => ro.observe(n));
      return () => ro.disconnect();
    }, [items.length]);

    // place each item in the shortest column so far
    const place = useMemo(() => {
      const colH = new Array(cols).fill(0);
      return items.map((_, i) => {
        let c = 0;
        for (let k = 1; k < cols; k++) if (colH[k] < colH[c] - 1) c = k;
        const top = colH[c];
        colH[c] += (heights[i] ?? 0) + gap;
        return { c, top, height: Math.max(...colH) - gap };
      });
    }, [items, cols, heights, gap]);
    const total = place.length ? place[place.length - 1].height : 0;
    const measured = heights.length === items.length && width > 0;
    const colW = `calc((100% - ${(cols - 1) * gap}px) / ${cols})`;

    return (
      <div
        ref={box}
        className={merge("sb relative w-full", className)}
        style={{ height: measured ? total : undefined, ...style }}
        {...props}
      >
        {items.map((child, i) => (
          <div
            key={(child as React.ReactElement).key ?? i}
            data-masonry-item=""
            style={
              measured
                ? {
                    position: "absolute",
                    width: colW,
                    top: place[i].top,
                    insetInlineStart: `calc(${colW} * ${place[i].c} + ${place[i].c * gap}px)`,
                  }
                : {
                    width: colW,
                    display: "inline-block",
                    verticalAlign: "top",
                    marginInlineEnd: (i + 1) % cols ? gap : 0,
                    marginBottom: gap,
                  }
            }
          >
            {child}
          </div>
        ))}
      </div>
    );
  },
);
Masonry.displayName = "Masonry";
export default Masonry;
