import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { finite } from "../../utils/finite";
import { useControllable } from "../../hooks/useControllable";
import type { SbColor, SbSize } from "../../utils/props";
import { announce } from "../../utils/announce";
import { useKeepFocus } from "../../hooks/useKeepFocus";
import { t, useWords } from "../../utils/locale";

export type PaginationVariant = "flat" | "outlined" | "light";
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
  /** Show the page numbers. Without them only Previous and Next stay. */
  showPages?: boolean;
  /** The short form for narrow places: "2 / 10" between Previous and Next, in place of the page numbers. */
  simple?: boolean;
  /** What a page number shows, e.g. other numerals. */
  formatLabel?: (page: number) => React.ReactNode;
  /** The address of a page. The buttons become links, which open in a new tab and which search engines follow. */
  getHref?: (page: number) => string;
  /** Render those links with your router. Receives the anchor props. */
  renderLink?: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => React.ReactNode;
  /** In place of the Previous arrow. */
  prevIcon?: React.ReactNode;
  /** In place of the Next arrow. */
  nextIcon?: React.ReactNode;
  /** In place of the "…" for skipped pages. */
  dotsIcon?: React.ReactNode;
  /** Join the buttons into one group. */
  compact?: boolean;
  variant?: PaginationVariant;
  color?: PaginationColor;
  size?: PaginationSize;
  radius?: PaginationRadius;
  disabled?: boolean;
  /** Accessible name of the navigation landmark. */
  "aria-label"?: string;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<PaginationSlot, string>>;
  styles?: Partial<Record<PaginationSlot, React.CSSProperties>>;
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

// arrows point the reading direction: mirrored in right-to-left
const Icon = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 16 16"
    width="16"
    height="16"
    fill="none"
    aria-hidden
    className="rtl:-scale-x-100"
  >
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
    showPages = true,
    simple: isSimple = false,
    formatLabel,
    getHref,
    renderLink,
    prevIcon,
    nextIcon,
    dotsIcon,
    compact: isCompact = false,
    variant = "flat",
    color = "primary",
    size = "md",
    radius = "md",
    disabled: isDisabled = false,
    "aria-label": ariaLabel = t("Pagination"),
    className,
    classNames,
    styles,
  },
  ref,
) {
  useWords();
  const pages = Math.max(1, Math.floor(finite(total, 1)));
  const [raw, setPage] = useControllable(pageProp, defaultPage, onChange);
  const page = Math.min(Math.max(1, finite(raw, 1)), pages);
  const go = (p: number) => {
    const next = Math.min(Math.max(1, p), pages);
    if (next === page) return;
    setPage(next);
    // VoiceOver says nothing when aria-current moves; "simple" has its own status
    if (!isSimple) announce(t("Page {1} of {2}", next, pages));
  };
  const jump = siblings * 2 + 1;

  // place the cursor on the current page's button; slide only after first paint
  const listRef = useRef<HTMLUListElement>(null);
  // Next on the last page: the page it went to, or without numbers the other arrow
  useKeepFocus(
    listRef,
    () =>
      listRef.current?.querySelector<HTMLElement>("button[aria-current]") ??
      listRef.current?.querySelector<HTMLElement>("button:not(:disabled)"),
  );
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
  }, [
    page,
    pages,
    siblings,
    boundaries,
    size,
    variant,
    isCompact,
    showControls,
    showPages,
    isSimple,
  ]);
  useEffect(() => {
    if (cursor && !animate) {
      const f = requestAnimationFrame(() => setAnimate(true));
      return () => cancelAnimationFrame(f);
    }
  }, [cursor, animate]);

  const base = cx(
    "sb sb-press inline-flex items-center justify-center px-2 font-medium tabular-nums transition-colors",
    "focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    sizeClass[size],
    isCompact ? "rounded-none" : radiusClass[radius],
  );
  const idle = cx("text-default-700", variantClass[variant]);

  /** A button, or with `getHref` a link to the page it leads to. */
  const control = (
    to: number,
    label: string,
    off: boolean,
    { className, ...props }: { className: string; style?: React.CSSProperties; rel?: string },
    children: React.ReactNode,
    current = false,
  ) => {
    const shared = {
      // text of your own is part of the name: voice control goes by what is seen
      "aria-label":
        typeof children === "string" && !label.includes(children) ? `${children}, ${label}` : label,
      "aria-current": current ? ("page" as const) : undefined,
      className,
      style: props.style,
    };
    if (!getHref)
      return (
        <button type="button" disabled={off} onClick={() => go(to)} {...shared}>
          {children}
        </button>
      );
    // a link without an address can't be followed or focused
    if (off)
      return (
        <a role="link" aria-disabled {...shared}>
          {children}
        </a>
      );
    const link: React.AnchorHTMLAttributes<HTMLAnchorElement> = {
      ...shared,
      href: getHref(Math.min(Math.max(1, to), pages)),
      rel: props.rel,
      // A click that opens a new tab leaves this page where it is. The page
      // changes once the browser has followed the link: sooner, Next would
      // already point one page further.
      onClick: (e) => {
        if (!(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) setTimeout(() => go(to));
      },
    };
    return renderLink ? renderLink({ ...link, children }) : <a {...link}>{children}</a>;
  };

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      className={cx("sb", className, classNames?.base)}
      style={styles?.base}
    >
      <ul
        ref={listRef}
        className={cx(
          "relative m-0 flex list-none items-center p-0",
          !isCompact && "flex-wrap",
          isCompact ? cx("isolate overflow-hidden", radiusClass[radius]) : "gap-1",
          isCompact && variant === "outlined" && "[&>li:not(:first-child)>*]:-ms-0.5",
        )}
      >
        {cursor && (
          <li
            aria-hidden
            role="presentation"
            className={merge(
              cx(
                "pointer-events-none absolute z-[1]",
                animate &&
                  "transition-[left,top,width] duration-300 ease-out motion-reduce:transition-none",
                isCompact ? "rounded-none" : radiusClass[radius],
                cursorClass[color],
              ),
              classNames?.cursor,
            )}
            style={{ ...cursor, ...styles?.cursor }}
          />
        )}
        {showControls && (
          <li>
            {control(
              page - 1,
              t("Previous page"),
              isDisabled || page <= 1,
              {
                className: merge(cx(base, idle), classNames?.prev),
                style: styles?.prev,
                rel: "prev",
              },
              prevIcon ?? <Icon d="M10 4L6 8l4 4" />,
            )}
          </li>
        )}
        {isSimple && (
          <li
            className={cx(
              "flex items-center justify-center whitespace-nowrap px-2 text-default-700 tabular-nums",
              sizeClass[size],
            )}
            // as wide as the last page, so Next stays under the pointer
            style={{ minWidth: `calc(${String(pages).length * 2 + 3}ch + 1rem)` }}
          >
            <span role="status" className="sr-only">
              {t("Page {1} of {2}", page, pages)}
            </span>
            <span aria-hidden>
              <span key={page} className="sb-fade-in inline-block font-medium text-foreground">
                {formatLabel ? formatLabel(page) : page}
              </span>
              {" / "}
              {formatLabel ? formatLabel(pages) : pages}
            </span>
          </li>
        )}
        {showPages &&
          !isSimple &&
          paginationItems(page, pages, siblings, boundaries).map((it) => {
            if (typeof it !== "number") {
              const forward = it === "dots-end";
              return (
                <li key={it}>
                  {control(
                    forward ? page + jump : page - jump,
                    forward ? t("Next {1} pages", jump) : t("Previous {1} pages", jump),
                    isDisabled,
                    {
                      className: merge(
                        cx(base, "group text-default-500", variantClass.light),
                        classNames?.dots,
                      ),
                      style: styles?.dots,
                    },
                    <>
                      <span aria-hidden className="group-hover:hidden group-focus-visible:hidden">
                        {dotsIcon ?? "…"}
                      </span>
                      <span
                        aria-hidden
                        className="hidden group-hover:inline group-focus-visible:inline"
                      >
                        <Icon
                          d={forward ? "M4 4l4 4-4 4M9 4l4 4-4 4" : "M12 4L8 8l4 4M7 4L3 8l4 4"}
                        />
                      </span>
                    </>,
                  )}
                </li>
              );
            }
            const current = it === page;
            return (
              <li key={it}>
                {control(
                  it,
                  t("Page {1}", it),
                  isDisabled,
                  {
                    className: merge(
                      cx(base, current ? cx("relative z-[2]", activeText[color]) : idle),
                      classNames?.item,
                    ),
                    style: styles?.item,
                  },
                  formatLabel ? formatLabel(it) : it,
                  current,
                )}
              </li>
            );
          })}
        {showControls && (
          <li>
            {control(
              page + 1,
              t("Next page"),
              isDisabled || page >= pages,
              {
                className: merge(cx(base, idle), classNames?.next),
                style: styles?.next,
                rel: "next",
              },
              nextIcon ?? <Icon d="M6 4l4 4-4 4" />,
            )}
          </li>
        )}
      </ul>
    </nav>
  );
});

Pagination.displayName = "Pagination";

export default Pagination;
