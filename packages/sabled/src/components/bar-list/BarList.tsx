import "../../styles/base.css";
import "../../styles/chart.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx } from "../../utils/cx";
import { resolveColor, type ChartColor } from "../../utils/chart";

export interface BarListItem {
  name: string;
  value: number;
  /** Makes the row a link. */
  href?: string;
  icon?: React.ReactNode;
  color?: ChartColor;
}

export interface BarListProps extends Omit<React.HTMLAttributes<HTMLUListElement>, "color"> {
  data: BarListItem[];
  /** Colour for every bar (series slot 1-8 or CSS). Default slot 1. */
  color?: ChartColor;
  /** Sort by value. Default "desc". */
  sort?: "desc" | "asc" | "none";
  format?: (v: number) => string;
  /** Called when a row is clicked (rows become buttons). */
  onItemClick?: (item: BarListItem) => void;
}

/** Ranked horizontal bars with labels and values: top pages, referrers, countries. */
const BarList = forwardRef<HTMLUListElement, BarListProps>(
  (
    {
      data,
      color,
      sort = "desc",
      format = (v) => v.toLocaleString(),
      onItemClick,
      className,
      ...props
    },
    ref,
  ) => {
    const rows =
      sort === "none"
        ? data
        : [...data].sort((a, b) => (sort === "desc" ? b.value - a.value : a.value - b.value));
    const max = Math.max(1, ...rows.map((r) => r.value));
    return (
      <ul
        ref={ref}
        className={cx("sb sb-chart m-0 flex list-none flex-col gap-1.5 p-0", className)}
        {...props}
      >
        {rows.map((r) => {
          const inner = (
            <>
              <span className="relative flex h-8 min-w-0 flex-1 items-center">
                <span
                  aria-hidden
                  className="absolute inset-y-0 start-0 rounded-e-[4px] rounded-s-sm opacity-25 transition-[width] duration-500 motion-reduce:transition-none"
                  style={{
                    width: `${(Math.max(0, r.value) / max) * 100}%`,
                    background: resolveColor(r.color ?? color, 0),
                  }}
                />
                <span className="relative flex min-w-0 items-center gap-2 ps-2 text-sm text-foreground">
                  {r.icon && <span className="flex shrink-0 [&>svg]:size-4">{r.icon}</span>}
                  <span className="truncate">{r.name}</span>
                </span>
              </span>
              <span className="shrink-0 text-sm font-medium text-foreground tabular-nums">
                {format(r.value)}
              </span>
            </>
          );
          const cls = "flex w-full items-center gap-4 rounded-md text-start";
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
