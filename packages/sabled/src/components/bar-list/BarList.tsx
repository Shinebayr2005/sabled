import "../../styles/base.css";
import "../../styles/chart.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx } from "../../utils/cx";
import { paletteColor, useDrawIn, type ChartColor, type ChartPalette } from "../../utils/chart";

export interface BarListItem {
  name: string;
  value: number;
  /** Makes the row a link. */
  href?: string;
  icon?: React.ReactNode;
  color?: ChartColor;
}

export type BarListVariant = "tinted" | "line";

export interface BarListProps extends Omit<React.HTMLAttributes<HTMLUListElement>, "color"> {
  data: BarListItem[];
  /**
   * "tinted": a soft bar behind the label (default). "line": the label above a
   * thin bar.
   */
  variant?: BarListVariant;
  /** One colour for every bar (series slot 1-8 or CSS). Default slot 1. */
  color?: ChartColor;
  /** Colour each row from a palette instead (see ChartPalette). */
  palette?: ChartPalette;
  /** Sort by value. Default "desc". */
  sort?: "desc" | "asc" | "none";
  format?: (v: number) => string;
  /** Show each row's share of the total next to the value. */
  showPercent?: boolean;
  /** Grow the bars in on mount. Default true. */
  animate?: boolean;
  /** Called when a row is clicked (rows become buttons). */
  onItemClick?: (item: BarListItem) => void;
}

const slot = (c: ChartColor) => (typeof c === "number" ? paletteColor("categorical", c - 1) : c);

/** Ranked horizontal bars with labels and values: top pages, referrers, countries. */
const BarList = forwardRef<HTMLUListElement, BarListProps>(
  (
    {
      data,
      variant = "tinted",
      color,
      palette,
      sort = "desc",
      format = (v) => v.toLocaleString(),
      showPercent = false,
      animate = true,
      onItemClick,
      className,
      ...props
    },
    ref,
  ) => {
    const drawn = useDrawIn() || !animate;
    const rows =
      sort === "none"
        ? data
        : [...data].sort((a, b) => (sort === "desc" ? b.value - a.value : a.value - b.value));
    const max = Math.max(1, ...rows.map((r) => r.value));
    const total = rows.reduce((s, r) => s + Math.max(0, r.value), 0) || 1;
    const colourOf = (r: BarListItem, i: number) =>
      r.color !== undefined
        ? slot(r.color)
        : palette
          ? paletteColor(palette, i, rows.length)
          : slot(color ?? 1);
    return (
      <ul
        ref={ref}
        className={cx(
          "sb sb-chart m-0 flex list-none flex-col p-0",
          variant === "line" ? "gap-3" : "gap-1.5",
          className,
        )}
        {...props}
      >
        {rows.map((r, i) => {
          const c = colourOf(r, i);
          const w = drawn ? `${(Math.max(0, r.value) / max) * 100}%` : "0%";
          const grow = {
            width: w,
            transition: `width 700ms cubic-bezier(0.16,1,0.3,1) ${i * 40}ms`,
          };
          const value = (
            <span className="shrink-0 text-sm font-medium text-foreground tabular-nums">
              {format(r.value)}
              {showPercent && (
                <span className="ms-2 font-normal text-default-600">
                  {Math.round((Math.max(0, r.value) / total) * 100)}%
                </span>
              )}
            </span>
          );
          const label = (
            <span
              className={cx(
                "relative flex min-w-0 items-center gap-2 text-sm",
                "text-foreground",
                variant !== "line" && "ps-2.5",
              )}
            >
              {r.icon && <span className="flex shrink-0 [&>svg]:size-4">{r.icon}</span>}
              <span className="truncate">{r.name}</span>
            </span>
          );
          const inner =
            variant === "line" ? (
              <span className="flex w-full flex-col gap-1.5">
                <span className="flex items-center gap-4">
                  <span className="min-w-0 flex-1">{label}</span>
                  {value}
                </span>
                <span
                  aria-hidden
                  className="h-1.5 w-full overflow-hidden rounded-full bg-default-100"
                >
                  <span className="block h-full rounded-full" style={{ ...grow, background: c }} />
                </span>
              </span>
            ) : (
              <>
                <span className="relative flex h-8 min-w-0 flex-1 items-center">
                  <span
                    aria-hidden
                    className="absolute inset-y-0 start-0 rounded-s-sm rounded-e-[4px]"
                    style={{
                      ...grow,
                      background: `color-mix(in oklab, ${c} 28%, transparent)`,
                    }}
                  />
                  {label}
                </span>
                {value}
              </>
            );
          const cls = cx(
            "flex w-full items-center gap-4 rounded-md text-start transition-colors",
            variant === "line" && "px-1 py-0.5",
          );
          const interactiveCls =
            "hover:bg-default-100 focus-visible:outline-2 focus-visible:outline-focus";
          return (
            <li key={r.name}>
              {r.href ? (
                <a href={r.href} className={cx(cls, interactiveCls, "no-underline")}>
                  {inner}
                </a>
              ) : onItemClick ? (
                <button
                  type="button"
                  onClick={() => onItemClick(r)}
                  className={cx(cls, interactiveCls)}
                >
                  {inner}
                </button>
              ) : (
                <div className={cls}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    );
  },
);
BarList.displayName = "BarList";
export default BarList;
