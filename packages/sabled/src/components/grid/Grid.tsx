import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import {
  alignValue,
  BREAKPOINTS,
  responsiveVars,
  type Breakpoint,
  gapStyle,
  type FlexAlign,
  type Responsive,
  type Space,
} from "../../utils/layout";

export interface GridProps extends React.HTMLAttributes<HTMLElement> {
  /** Number of equal columns, or one per breakpoint: `{ base: 1, sm: 2, lg: 4 }`. Default 12. */
  cols?: Responsive<number>;
  /** Instead of `cols`: fit as many columns of at least this width as there is room for. */
  minChildWidth?: string | number;
  gap?: Space;
  rowGap?: Space;
  columnGap?: Space;
  /** Vertical alignment of the items in their row. */
  align?: FlexAlign;
  as?: React.ElementType;
}

export interface GridItemProps extends React.HTMLAttributes<HTMLElement> {
  /** Columns to span, per breakpoint if you like. `"full"` spans the whole row. */
  span?: Responsive<number | "full">;
  /** Columns to skip before this item. */
  offset?: Responsive<number>;
  as?: React.ElementType;
}

/**
 * A CSS grid with responsive columns. Breakpoints: sm 40rem, md 48rem, lg 64rem, xl 80rem,
 * the same as Tailwind's.
 */
const Grid = forwardRef<HTMLElement, GridProps>(
  (
    {
      cols = 12,
      minChildWidth,
      gap = "md",
      rowGap,
      columnGap,
      align,
      as: Comp = "div",
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const min = typeof minChildWidth === "number" ? `${minChildWidth}px` : minChildWidth;
    return (
      <Comp
        ref={ref}
        className={merge(cx("sb", min ? "sb-grid-auto" : "sb-grid"), className)}
        style={{
          ...(min ? { "--sb-min": min } : responsiveVars("cols", cols)),
          ...gapStyle(gap, rowGap, columnGap),
          alignItems: alignValue(align),
          ...style,
        }}
        {...props}
      />
    );
  },
);
Grid.displayName = "Grid";

// start = offset + 1 (or auto), end = "span N"; a full-width item runs 1 / -1
function itemVars(span: GridItemProps["span"], offset: GridItemProps["offset"]) {
  const per = <T,>(v: Responsive<T> | undefined): Partial<Record<Breakpoint, T>> =>
    v === undefined
      ? {}
      : typeof v === "object" && v !== null
        ? (v as Partial<Record<Breakpoint, T>>)
        : { base: v as T };
  const spans = per(span);
  const offsets = per(offset);
  const out: Record<string, string> = {};
  let full = false; // a smaller breakpoint made it full width
  for (const bp of BREAKPOINTS) {
    const s = spans[bp];
    const o = offsets[bp];
    if (s === "full") {
      out[`--sb-span-${bp}`] = "-1";
      out[`--sb-offset-${bp}`] = "1";
      full = true;
      continue;
    }
    if (s !== undefined) out[`--sb-span-${bp}`] = `span ${s}`;
    if (o !== undefined) out[`--sb-offset-${bp}`] = String(o + 1);
    // leaving full width: drop its forced start column, or the item jumps to a new row
    else if (full && s !== undefined) out[`--sb-offset-${bp}`] = "auto";
    if (s !== undefined) full = false;
  }
  return out as React.CSSProperties;
}

/** One cell of a Grid that can span several columns. */
export const GridItem = forwardRef<HTMLElement, GridItemProps>(
  ({ span, offset, as: Comp = "div", className, style, ...props }, ref) => (
    <Comp
      ref={ref}
      className={merge("sb sb-grid-item min-w-0", className)}
      style={{ ...itemVars(span, offset), ...style }}
      {...props}
    />
  ),
);
GridItem.displayName = "GridItem";

export default Grid;
