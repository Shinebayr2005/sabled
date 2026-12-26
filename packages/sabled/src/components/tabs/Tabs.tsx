import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import type { SbColor, SbSize } from "../../utils/props";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type TabsVariant = "solid" | "underlined" | "outlined" | "light";
export type TabsColor = SbColor;
export type TabsSize = SbSize;
export type TabsRadius = "none" | "sm" | "md" | "lg" | "full";
export type TabsPlacement = "top" | "start";

/** Inner parts of Tabs that `classNames` can style. */
export type TabsSlot = "base" | "tabList" | "tab" | "cursor" | "panel";

export interface TabProps {
  /** Unique key of the tab, used by `selectedKey`. */
  id: string;
  /** The tab's label. */
  title: React.ReactNode;
  /** Panel content. */
  children?: React.ReactNode;
  disabled?: boolean;
  /** Accessible name when `title` is only an icon. */
  "aria-label"?: string;
}

/** One tab. Used only inside `<Tabs>`, which renders it. */
export const Tab: React.FC<TabProps> = () => null;
Tab.displayName = "Tab";

export interface TabsProps {
  /** `<Tab>` elements. */
  children: React.ReactNode;
  /** Controlled selected tab id. */
  selectedKey?: string;
  /** Initially selected tab id when uncontrolled (defaults to the first enabled tab). */
  defaultSelectedKey?: string;
  onSelectionChange?: (key: string) => void;
  variant?: TabsVariant;
  color?: TabsColor;
  size?: TabsSize;
  radius?: TabsRadius;
  /** Tabs on top, or a vertical list at the start. */
  placement?: TabsPlacement;
  /** Stretch the tab list to the full width. */
  fullWidth?: boolean;
  disabled?: boolean;
  /**
   * `automatic`: arrow keys select as they move (best when panels are cheap).
   * `manual`: arrow keys move focus, Enter or Space selects.
   */
  keyboardActivation?: "automatic" | "manual";
  /** Keep hidden panels mounted, e.g. to preserve form state. */
  keepMounted?: boolean;
  /** Accessible name of the tab list. */
  "aria-label"?: string;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<TabsSlot, string>>;
  styles?: Partial<Record<TabsSlot, React.CSSProperties>>;
}

const sizeClass: Record<TabsSize, string> = {
  sm: "h-7 text-tiny",
  md: "h-8 text-small",
  lg: "h-9 text-medium",
};
const padClass: Record<TabsSize, string> = { sm: "px-2.5", md: "px-3", lg: "px-4" };
// vertical underlined tabs leave room for the line on the left
const padEnd: Record<TabsSize, string> = { sm: "pe-2.5", md: "pe-3", lg: "pe-4" };
const radiusClass: Record<TabsRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};
// list radius is one step larger than the cursor's so the cursor sits inside it
const listRadius: Record<TabsRadius, string> = {
  none: "rounded-none",
  sm: "rounded-md",
  md: "rounded-lg",
  lg: "rounded-xl",
  full: "rounded-full",
};
const cursorColor: Record<TabsColor, string> = {
  default: "bg-content1 shadow-sm",
  primary: "bg-primary shadow-sm",
  secondary: "bg-secondary shadow-sm",
  success: "bg-success shadow-sm",
  warning: "bg-warning shadow-sm",
  danger: "bg-danger shadow-sm",
};
const selectedText: Record<TabsColor, string> = {
  default: "text-foreground",
  primary: "text-primary-foreground",
  secondary: "text-secondary-foreground",
  success: "text-success-foreground",
  warning: "text-warning-foreground",
  danger: "text-danger-foreground",
};
const lineColor: Record<TabsColor, string> = {
  default: "bg-foreground",
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};
const lineText: Record<TabsColor, string> = {
  default: "text-foreground",
  primary: "text-primary-600",
  secondary: "text-secondary-600",
  success: "text-success-600",
  warning: "text-warning-600",
  danger: "text-danger",
};

/** Switch between views of related content without leaving the page. */
const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  {
    children,
    selectedKey,
    defaultSelectedKey,
    onSelectionChange,
    variant = "solid",
    color = "default",
    size = "md",
    radius = "md",
    placement = "top",
    fullWidth = false,
    disabled: isDisabled = false,
    keyboardActivation = "automatic",
    keepMounted = false,
    "aria-label": ariaLabel,
    className,
    classNames,
    styles,
  },
  ref,
) {
  const tabs = React.Children.toArray(children).filter(
    (c): c is React.ReactElement<TabProps> => React.isValidElement(c) && c.type === Tab,
  );
  const items = tabs.map((t) => t.props);
  const enabled = (t: TabProps) => !isDisabled && !t.disabled;
  const firstKey = items.find(enabled)?.id ?? items[0]?.id ?? "";

  const [selected, setSelected] = useControllable(
    selectedKey,
    defaultSelectedKey ?? firstKey,
    onSelectionChange,
  );
  const baseId = useId();
  const tabId = (key: string) => `${baseId}-tab-${key}`;
  const panelId = (key: string) => `${baseId}-panel-${key}`;

  const vertical = placement === "start";
  const underlined = variant === "underlined";
  const listRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());

  // the sliding cursor follows the selected tab
  const [cursor, setCursor] = useState<React.CSSProperties | null>(null);
  const [animate, setAnimate] = useState(false);
  useIsomorphicLayoutEffect(() => {
    const el = tabRefs.current.get(selected);
    const list = listRef.current;
    if (!el || !list) return;
    const place = () =>
      setCursor(
        underlined
          ? vertical
            ? { top: el.offsetTop, height: el.offsetHeight, left: 0, width: 2 }
            : { left: el.offsetLeft, width: el.offsetWidth, bottom: 0, height: 2 }
          : {
              left: el.offsetLeft,
              top: el.offsetTop,
              width: el.offsetWidth,
              height: el.offsetHeight,
            },
      );
    place();
    if (typeof ResizeObserver === "undefined") return;
    // the tabs themselves too: with fullWidth they grow while the list keeps its size
    const ro = new ResizeObserver(place);
    ro.observe(list);
    tabRefs.current.forEach((tab) => ro.observe(tab));
    return () => ro.disconnect();
  }, [selected, underlined, vertical, items.length, fullWidth, size, variant]);
  // no slide on first paint, only between tabs
  useEffect(() => {
    if (cursor && !animate) {
      const f = requestAnimationFrame(() => setAnimate(true));
      return () => cancelAnimationFrame(f);
    }
  }, [cursor, animate]);

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    // arrows follow what the eye sees: right-to-left tabs run leftward
    const rtl = !vertical && getComputedStyle(e.currentTarget).direction === "rtl";
    const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const prev = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const usable = items.map((t, i) => (enabled(t) ? i : -1)).filter((i) => i >= 0);
    if (!usable.length) return;
    const pos = usable.indexOf(index);
    let target: number | undefined;
    if (e.key === next) target = usable[(pos + 1) % usable.length];
    else if (e.key === prev) target = usable[(pos - 1 + usable.length) % usable.length];
    else if (e.key === "Home") target = usable[0];
    else if (e.key === "End") target = usable[usable.length - 1];
    else if ((e.key === "Enter" || e.key === " ") && keyboardActivation === "manual") {
      e.preventDefault();
      setSelected(items[index].id);
      return;
    }
    if (target === undefined) return;
    e.preventDefault();
    const key = items[target].id;
    tabRefs.current.get(key)?.focus();
    if (keyboardActivation === "automatic") setSelected(key);
  };

  const listClass = merge(
    cx(
      "relative flex",
      vertical ? "flex-col" : "flex-row",
      !vertical && (fullWidth ? "w-full" : "self-start"),
      variant === "solid" && cx("bg-default-100 p-1", listRadius[radius]),
      variant === "outlined" && cx("border-2 border-default-200 p-1", listRadius[radius]),
      underlined && (vertical ? "border-s border-divider" : "border-b border-divider"),
      !underlined && "gap-1",
      !vertical && "max-w-full overflow-x-auto sb-tabs-scroll",
    ),
    classNames?.tabList,
  );

  return (
    <div
      ref={ref}
      className={merge(
        cx("sb flex", vertical ? "flex-row items-start gap-4" : "flex-col gap-3"),
        className,
        classNames?.base,
      )}
      style={styles?.base}
    >
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation={vertical ? "vertical" : "horizontal"}
        className={listClass}
        style={styles?.tabList}
      >
        {cursor && (
          <span
            aria-hidden
            className={merge(
              cx(
                "pointer-events-none absolute",
                animate &&
                  "transition-[left,top,width,height,background-color] duration-300 ease-[cubic-bezier(0.34,1.2,0.64,1)] motion-reduce:transition-none",
                underlined
                  ? lineColor[color]
                  : cx(
                      radiusClass[radius],
                      variant === "light" ? "bg-default-100" : cursorColor[color],
                    ),
              ),
              classNames?.cursor,
            )}
            style={{ ...cursor, ...styles?.cursor }}
          />
        )}
        {items.map((t, i) => {
          const isSel = t.id === selected;
          const usable = enabled(t);
          return (
            <button
              key={t.id}
              ref={(el) => {
                if (el) tabRefs.current.set(t.id, el);
                else tabRefs.current.delete(t.id);
              }}
              type="button"
              role="tab"
              id={tabId(t.id)}
              aria-selected={isSel}
              aria-controls={panelId(t.id)}
              aria-label={t["aria-label"]}
              tabIndex={isSel ? 0 : -1}
              disabled={!usable}
              onClick={() => setSelected(t.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={merge(
                cx(
                  "sb sb-press relative z-10 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-medium transition-colors",
                  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                  sizeClass[size],
                  underlined && vertical ? `ps-4 ${padEnd[size]}` : padClass[size],
                  underlined ? "rounded-none" : radiusClass[radius],
                  fullWidth && !vertical && "flex-1",
                  vertical ? "justify-start" : "justify-center",
                  isSel
                    ? underlined
                      ? lineText[color]
                      : variant === "light"
                        ? "text-foreground"
                        : selectedText[color]
                    : "text-default-600 hover:text-foreground",
                  !usable && "cursor-not-allowed opacity-50",
                ),
                classNames?.tab,
              )}
              style={styles?.tab}
            >
              {t.title}
            </button>
          );
        })}
      </div>
      {items.map((t) => {
        const isSel = t.id === selected;
        if (!isSel && !keepMounted) return null;
        return (
          <div
            key={t.id}
            role="tabpanel"
            id={panelId(t.id)}
            aria-labelledby={tabId(t.id)}
            hidden={!isSel}
            // an empty panel (tabs used as a switch) would be an invisible tab stop
            tabIndex={t.children == null ? undefined : 0}
            className={merge(
              "min-w-0 flex-1 rounded-md focus-visible:outline-2 focus-visible:outline-focus",
              classNames?.panel,
            )}
            style={styles?.panel}
          >
            {t.children}
          </div>
        );
      })}
    </div>
  );
});

Tabs.displayName = "Tabs";

export default Tabs;
