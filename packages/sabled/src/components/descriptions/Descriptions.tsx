import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";

export interface DescriptionsItem {
  key?: string;
  label: React.ReactNode;
  children: React.ReactNode;
  /** Columns this item spans (in the horizontal layout). */
  span?: number;
}

/** Inner parts of Descriptions that `classNames` can style. */
export type DescriptionsSlot = "base" | "title" | "label" | "value";

export interface DescriptionsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  items: DescriptionsItem[];
  title?: React.ReactNode;
  /** Shown at the end of the title row, e.g. an Edit button. */
  extra?: React.ReactNode;
  /** Items per row. Default 3 (1 on small screens). */
  columns?: 1 | 2 | 3 | 4;
  /** `horizontal`: label beside the value; `vertical`: label above. */
  layout?: "horizontal" | "vertical";
  bordered?: boolean;
  size?: "sm" | "md" | "lg";
  classNames?: Partial<Record<DescriptionsSlot, string>>;
  styles?: Partial<Record<DescriptionsSlot, React.CSSProperties>>;
}

const cols = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};
const spans: Record<number, string> = {
  2: "sm:col-span-2",
  3: "lg:col-span-3",
  4: "lg:col-span-4",
};
const pad = { sm: "px-3 py-2", md: "px-4 py-3", lg: "px-5 py-4" };

/**
 * Read-only label/value pairs (an order, a profile, settings summary). A
 * real description list (`dl`), laid out in a responsive grid.
 */
const Descriptions = forwardRef<HTMLDivElement, DescriptionsProps>(
  (
    {
      items,
      title,
      extra,
      columns = 3,
      layout = "vertical",
      bordered = false,
      size = "md",
      className,
      classNames,
      styles,
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      className={merge("sb text-sm", className, classNames?.base)}
      {...props}
      style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
    >
      {(title || extra) && (
        <div className="mb-3 flex items-center justify-between gap-4">
          {title && (
            <div
              className={merge("text-base font-semibold text-foreground", classNames?.title)}
              style={styles?.title}
            >
              {title}
            </div>
          )}
          {extra}
        </div>
      )}
      <dl
        className={cx(
          "m-0 grid grid-cols-1",
          cols[columns],
          bordered
            ? "overflow-hidden rounded-xl border border-default-200 [&>div]:-mb-px [&>div]:-me-px [&>div]:border-e [&>div]:border-b [&>div]:border-default-200"
            : "gap-x-6 gap-y-4",
        )}
      >
        {items.map((it, i) => (
          <div
            key={it.key ?? i}
            className={cx(
              "flex min-w-0",
              it.span && it.span > 1 && spans[Math.min(it.span, columns)],
              layout === "horizontal" ? "flex-row gap-3" : "flex-col gap-1",
              bordered && layout === "vertical" && pad[size],
            )}
          >
            <dt
              className={merge(
                cx(
                  "shrink-0 text-default-600",
                  layout === "horizontal" && "w-32",
                  bordered && layout === "horizontal" && cx("bg-default-50", pad[size]),
                ),
                classNames?.label,
              )}
              style={styles?.label}
            >
              {it.label}
            </dt>
            <dd
              className={merge(
                cx(
                  "m-0 min-w-0 break-words text-foreground",
                  bordered && layout === "horizontal" && pad[size],
                ),
                classNames?.value,
              )}
              style={styles?.value}
            >
              {it.children}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  ),
);
Descriptions.displayName = "Descriptions";
export default Descriptions;
