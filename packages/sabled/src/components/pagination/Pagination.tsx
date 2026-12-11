import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import type { SbColor, SbSize } from "../../utils/props";
import { renamed, renamedValue } from "../../utils/deprecate";
import { OUTLINED_RENAMES } from "../../utils/renames";

export type PaginationVariant = "flat" | "outlined" | "light";
/** Old PaginationVariant values, accepted until 1.0. */
type LegacyPaginationVariant = "bordered";
export type PaginationColor = SbColor;
export type PaginationSize = SbSize;
export type PaginationRadius = "none" | "sm" | "md" | "lg" | "full";

/** Inner parts of Pagination that `classNames` can style. */
export type PaginationSlot = "base" | "item" | "cursor" | "prev" | "next" | "dots";

export interface PaginationProps {
  /** Number of pages. */
  total: number;
  /** Controlled current page (1-based). */
  page?: number;
  /** Initial page when uncontrolled. */
  defaultPage?: number;
  onChange?: (page: number) => void;
  /** Pages shown on each side of the current one. */
  siblings?: number;
  /** Pages always shown at the start and the end. */
  boundaries?: number;
  /** Show Previous and Next buttons. */
  showControls?: boolean;
  /** Join the buttons into one group. */
  compact?: boolean;
  /** @deprecated Use `compact`. Removed in 1.0. */
  isCompact?: boolean;
  variant?: PaginationVariant | LegacyPaginationVariant;
  color?: PaginationColor;
  size?: PaginationSize;
  radius?: PaginationRadius;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  /** Accessible name of the navigation landmark. */
  "aria-label"?: string;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<PaginationSlot, string>>;
}

type Item = number | "dots-start" | "dots-end";

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/** Which page numbers to show, with "dots" for the gaps (always the same count). */
export function paginationItems(page: number, total: number, siblings = 1, boundaries = 1): Item[] {
  const slots = siblings * 2 + 3 + boundaries * 2;
  if (total <= slots) return range(1, total);
  const start = range(1, boundaries);
  const end = range(total - boundaries + 1, total);
  const sibStart = Math.max(
    Math.min(page - siblings, total - boundaries - siblings * 2 - 1),
    boundaries + 2,
  );
  const sibEnd = Math.min(
    Math.max(page + siblings, boundaries + siblings * 2 + 2),
    total - boundaries - 1,
  );
  return [
    ...start,
    sibStart > boundaries + 2 ? "dots-start" : boundaries + 1,
    ...range(sibStart, sibEnd),
    sibEnd < total - boundaries - 1 ? "dots-end" : total - boundaries,
    ...end,
  ] as Item[];
}

const sizeClass: Record<PaginationSize, string> = {
  sm: "min-w-8 h-8 text-tiny",
  md: "min-w-9 h-9 text-small",
  lg: "min-w-10 h-10 text-medium",
};
const radiusClass: Record<PaginationRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// The current page's colour is a separate cursor that slides between pages;
// the current button only takes the text colour.
const cursorClass: Record<PaginationColor, string> = {
  default: "bg-default-700",
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};
const activeText: Record<PaginationColor, string> = {
  default: "text-default-50",
  primary: "text-primary-foreground",
  secondary: "text-secondary-foreground",
  success: "text-success-foreground",
  warning: "text-warning-foreground",
  danger: "text-danger-foreground",
};
const variantClass: Record<PaginationVariant, string> = {
  flat: "bg-default-100 hover:bg-default-200",
  outlined: "border-2 border-default-200 hover:bg-default-100",
  light: "hover:bg-default-100",
};

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
    <path
      d={d}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Move through a long list split into pages. */
const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    total,
    page: pageProp,
    defaultPage = 1,
    onChange,
    siblings = 1,
    boundaries = 1,
    showControls = true,
    compact: rawIsCompact = false,
    isCompact: legacyIsCompact,
    variant: rawVariant = "flat",
    color = "primary",
    size = "md",
    radius = "md",
    disabled: rawIsDisabled = false,
    isDisabled: legacyIsDisabled,
    "aria-label": ariaLabel = "Pagination",
    className,
    classNames,
  },
  ref,
) {
  const variant = renamedValue<PaginationVariant, LegacyPaginationVariant>(
    "Pagination",
    "variant",
    rawVariant,
    OUTLINED_RENAMES,
  );
  const isCompact = renamed("Pagination", "isCompact", "compact", legacyIsCompact, rawIsCompact);
  const isDisabled = renamed(
    "Pagination",
    "isDisabled",
    "disabled",
    legacyIsDisabled,
    rawIsDisabled,
  );
  const pages = Math.max(1, Math.floor(total));
  const [raw, setPage] = useControllable(pageProp, defaultPage, onChange);
  const page = Math.min(Math.max(1, raw), pages);
  const go = (p: number) => {
    const next = Math.min(Math.max(1, p), pages);
    if (next !== page) setPage(next);
  };
  const jump = siblings * 2 + 1;

  // place the cursor on the current page's button; slide only after first paint
  const listRef = useRef<HTMLUListElement>(null);
  const [cursor, setCursor] = useState<React.CSSProperties | null>(null);
  const [animate, setAnimate] = useState(false);
  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const place = () => {
      const el = list.querySelector<HTMLElement>("[aria-current='page']");
      setCursor(
        el
          ? {
              left: el.offsetLeft,
              top: el.offsetTop,
              width: el.offsetWidth,
              height: el.offsetHeight,
            }
          : null,
      );
    };
    place();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(place);
    ro.observe(list);
    return () => ro.disconnect();
  }, [page, pages, siblings, boundaries, size, variant, isCompact, showControls]);
  useEffect(() => {
    if (cursor && !animate) {
      const f = requestAnimationFrame(() => setAnimate(true));
      return () => cancelAnimationFrame(f);
    }
  }, [cursor, animate]);

  const base = cx(
    "sb-press inline-flex items-center justify-center px-2 font-medium tabular-nums outline-none transition-colors",
    "focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    "disabled:pointer-events-none disabled:opacity-50",
    sizeClass[size],
    isCompact ? "rounded-none" : radiusClass[radius],
  );
  const idle = cx("text-default-700", variantClass[variant]);

  return (
    <nav ref={ref} aria-label={ariaLabel} className={cx("sb", className, classNames?.base)}>
      <ul
        ref={listRef}
        className={cx(
          "relative m-0 flex list-none items-center p-0",
          !isCompact && "flex-wrap",
          isCompact ? cx("isolate overflow-hidden", radiusClass[radius]) : "gap-1",
          isCompact && variant === "outlined" && "[&>li:not(:first-child)>*]:-ml-0.5",
        )}
      >
        {cursor && (
          <li
            aria-hidden
            role="presentation"
            className={cx(
              "pointer-events-none absolute z-[1]",
              animate &&
                "transition-[left,top,width] duration-300 ease-out motion-reduce:transition-none",
              isCompact ? "rounded-none" : radiusClass[radius],
              cursorClass[color],
              classNames?.cursor,
            )}
            style={cursor}
          />
        )}
        {showControls && (
          <li>
            <button
              type="button"
              aria-label="Previous page"
              disabled={isDisabled || page <= 1}
              onClick={() => go(page - 1)}
              className={cx(base, idle, classNames?.prev)}
            >
              <Icon d="M10 4L6 8l4 4" />
            </button>
          </li>
        )}
        {paginationItems(page, pages, siblings, boundaries).map((it) => {
          if (typeof it !== "number") {
            const forward = it === "dots-end";
            return (
              <li key={it}>
                <button
                  type="button"
                  aria-label={forward ? `Next ${jump} pages` : `Previous ${jump} pages`}
                  disabled={isDisabled}
                  onClick={() => go(forward ? page + jump : page - jump)}
                  className={cx(
                    base,
                    "group text-default-500",
                    variantClass.light,
                    classNames?.dots,
                  )}
                >
                  <span aria-hidden className="group-hover:hidden group-focus-visible:hidden">
                    …
                  </span>
                  <span
                    aria-hidden
                    className="hidden group-hover:inline group-focus-visible:inline"
                  >
                    <Icon d={forward ? "M4 4l4 4-4 4M9 4l4 4-4 4" : "M12 4L8 8l4 4M7 4L3 8l4 4"} />
                  </span>
                </button>
              </li>
            );
          }
          const current = it === page;
          return (
            <li key={it}>
              <button
                type="button"
                aria-label={`Page ${it}`}
                aria-current={current ? "page" : undefined}
                disabled={isDisabled}
                onClick={() => go(it)}
                className={cx(
                  base,
                  // the cursor slides over the other pages; the current number sits above it
                  current ? cx("relative z-[2]", activeText[color]) : idle,
                  classNames?.item,
                )}
              >
                {it}
              </button>
            </li>
          );
        })}
        {showControls && (
          <li>
            <button
              type="button"
              aria-label="Next page"
              disabled={isDisabled || page >= pages}
              onClick={() => go(page + 1)}
              className={cx(base, idle, classNames?.next)}
            >
              <Icon d="M6 4l4 4-4 4" />
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
});

Pagination.displayName = "Pagination";

export default Pagination;
