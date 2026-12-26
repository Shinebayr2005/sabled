import "../../styles/base.css";
import "../../styles/chart.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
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
  classNames?: Partial<
    Record<
      | "base"
      | "icon"
      | "rank"
      | "bar"
      | "label"
      | "linkIcon"
      | "value"
      | "content"
      | "name"
      | "track"
      | "fill"
      | "item"
      | "action",
      string
    >
  >;
  styles?: Partial<
    Record<
      | "base"
      | "icon"
      | "rank"
      | "bar"
      | "label"
      | "linkIcon"
      | "value"
      | "content"
      | "name"
      | "track"
      | "fill"
      | "item"
      | "action",
      React.CSSProperties
    >
  >;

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
      classNames,
      styles,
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
        data-motion={animate}
        className={merge(
          cx(
            "sb sb-chart m-0 grid list-none content-start grid-cols-[minmax(0,1fr)_auto] p-0",
            "gap-1",
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {rows.map((r, i) => {
          const c = colourOf(r, i);
          const share = Math.round((Math.max(0, r.value) / total) * 100);
          const grow: React.CSSProperties = {
            width: drawn ? `${(Math.max(0, r.value) / max) * 100}%` : "0%",
            transition: `width 700ms cubic-bezier(0.16,1,0.3,1) ${i * 40}ms`,
          };
          const interactive = !!(r.href || onItemClick);
          const value = (
            <span
              className={merge(
                "flex shrink-0 items-baseline justify-end gap-2 text-sm font-semibold text-foreground tabular-nums",
                classNames?.icon,
              )}
              style={styles?.icon}
            >
              {format(r.value)}
              {showPercent && (
                <span
                  className={merge(
                    "w-9 text-end text-xs font-medium text-default-500",
                    classNames?.rank,
                  )}
                  style={styles?.rank}
                >
                  {share}%
                </span>
              )}
            </span>
          );
          const label = (
            <span
              className={merge(
                "relative flex min-w-0 items-center gap-2 text-sm font-medium text-foreground",
                classNames?.bar,
              )}
              style={styles?.bar}
            >
              {r.icon && (
                <span
                  className={merge(
                    "flex shrink-0 text-default-600 [&>svg]:size-4",
                    classNames?.icon,
                  )}
                  style={styles?.icon}
                >
                  {r.icon}
                </span>
              )}
              <span className={merge("truncate", classNames?.label)} style={styles?.label}>
                {r.name}
              </span>
              {r.href && (
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  className={merge(
                    "size-3.5 shrink-0 -translate-x-1 text-default-500 opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
                    classNames?.linkIcon,
                  )}
                  style={styles?.linkIcon}
                >
                  <path
                    d="M5.5 10.5l5-5M6.5 5.5h4v4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
          );
          const inner =
            variant === "line" ? (
              <span
                className={merge("col-span-2 flex w-full flex-col gap-2", classNames?.value)}
                style={styles?.value}
              >
                <span
                  className={merge("flex items-center gap-4", classNames?.content)}
                  style={styles?.content}
                >
                  <span className={merge("min-w-0 flex-1", classNames?.name)} style={styles?.name}>
                    {label}
                  </span>
                  {value}
                </span>
                <span
                  aria-hidden
                  className={merge(
                    "h-2 w-full overflow-hidden rounded-full bg-default-100",
                    classNames?.track,
                  )}
                  style={styles?.track}
                >
                  <span
                    className={merge("block h-full rounded-full", classNames?.fill)}
                    style={{
                      ...grow,
                      background: `linear-gradient(90deg, color-mix(in oklab, ${c} 55%, transparent), ${c})`,
                      ...styles?.fill,
                    }}
                  />
                </span>
              </span>
            ) : (
              <>
                <span
                  className={merge(
                    "relative flex h-9 min-w-0 flex-1 items-center overflow-hidden rounded-lg bg-default-100/60 px-3",
                    classNames?.bar,
                  )}
                  style={styles?.bar}
                >
                  <span
                    aria-hidden
                    className={merge(
                      "absolute inset-y-0 start-0 rounded-lg transition-[filter] duration-200 group-hover:saturate-[1.8] group-focus-visible:saturate-[1.8]",
                      classNames?.fill,
                    )}
                    style={{
                      ...grow,
                      background: `linear-gradient(90deg, color-mix(in oklab, ${c} 14%, transparent), color-mix(in oklab, ${c} 32%, transparent))`,
                      ...styles?.fill,
                    }}
                  />
                  {label}
                </span>
                {value}
              </>
            );
          const cls = cx(
            "group col-span-2 grid w-full grid-cols-subgrid items-center gap-x-4 rounded-lg text-start",
            variant === "line" ? "px-2 py-1.5" : "py-0.5",
            interactive &&
              "sb-press cursor-pointer outline-none [--sb-press:0.99] focus-visible:ring-2 focus-visible:ring-focus",
            variant === "line" && "transition-colors duration-200 hover:bg-default-100/70",
          );
          return (
            <li
              key={r.name}
              className={merge("col-span-2 grid grid-cols-subgrid", classNames?.item)}
              style={styles?.item}
            >
              {r.href ? (
                <a
                  href={r.href}
                  className={merge(cx(cls, "no-underline"), classNames?.action)}
                  style={styles?.action}
                >
                  {inner}
                </a>
              ) : onItemClick ? (
                <button
                  type="button"
                  onClick={() => onItemClick(r)}
                  className={merge(cx(cls), classNames?.action)}
                  style={styles?.action}
                >
                  {inner}
                </button>
              ) : (
                <div className={merge(cx(cls), classNames?.action)} style={styles?.action}>
                  {inner}
                </div>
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
