import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import type { SbColor, SbSize } from "../../utils/props";
import Dropdown from "../dropdown/Dropdown";
import { t, useWords } from "../../utils/locale";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type TabsVariant = "solid" | "underlined" | "outlined" | "light" | "card";
export type TabsColor = SbColor;
export type TabsSize = SbSize;
export type TabsRadius = "none" | "sm" | "md" | "lg" | "full";
export type TabsPlacement = "top" | "start";

/** Inner parts of Tabs that `classNames` can style. */
export type TabsSlot =
  | "base"
  | "bar"
  | "tabList"
  | "tab"
  | "cursor"
  | "panel"
  | "closeButton"
  | "addButton"
  | "moreButton";

export interface TabProps {
  /** Unique key of the tab, used by `selectedKey`. */
  id: string;
  /** The tab's label. */
  title: React.ReactNode;
  /** Panel content. */
  children?: React.ReactNode;
  disabled?: boolean;
  /** `false` keeps this tab when `Tabs` has `onClose`. */
  closable?: boolean;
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
  /**
   * Gives every tab a close button; Delete closes the focused one. Called with
   * the tab's id: remove it from your list. A neighbor is selected in its place.
   */
  onClose?: (key: string) => void;
  /**
   * Shows an add button after the tabs. Add a tab to your list when it is
   * called; without `selectedKey` the new tab is selected.
   */
  onAdd?: () => void;
  /** Tabs that don't fit: scroll sideways, or also list them in a menu at the end. */
  overflow?: "scroll" | "menu";
  /** Shown before the tab list. */
  startContent?: React.ReactNode;
  /** Shown at the far end, beside the tab list. */
  endContent?: React.ReactNode;
  closeIcon?: React.ReactNode;
  addIcon?: React.ReactNode;
  moreIcon?: React.ReactNode;
  /** Name of the close buttons, read before the tab's title. */
  closeLabel?: string;
  addLabel?: string;
  /** Name of the button that lists the tabs that don't fit. */
  moreLabel?: string;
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
// a closable tab leaves room for its button at the end
const padStart: Record<TabsSize, string> = { sm: "ps-2.5", md: "ps-3", lg: "ps-4" };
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
// a card tab is round where it doesn't meet the line
const cardRadius: Record<TabsRadius, [across: string, down: string]> = {
  none: ["rounded-none", "rounded-none"],
  sm: ["rounded-t-sm", "rounded-s-sm"],
  md: ["rounded-t-md", "rounded-s-md"],
  lg: ["rounded-t-lg", "rounded-s-lg"],
  full: ["rounded-t-xl", "rounded-s-xl"],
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

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
    <path d={d} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
const iconButton =
  "sb sb-press sb-press-sm inline-flex shrink-0 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-focus";
const barButton =
  "size-7 text-default-600 hover:bg-default-100 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50";

/** The element that stands in the list: a closable tab has a box around it. */
const boxOf = (tab: HTMLElement) =>
  tab.parentElement?.getAttribute("role") === "presentation" ? tab.parentElement : tab;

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
    onClose,
    onAdd,
    overflow = "scroll",
    startContent,
    endContent,
    closeIcon,
    addIcon,
    moreIcon,
    closeLabel = t("Close"),
    addLabel = t("Add tab"),
    moreLabel = t("More tabs"),
    keepMounted = false,
    "aria-label": ariaLabel,
    className,
    classNames,
    styles,
  },
  ref,
) {
  useWords();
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
  const card = variant === "card";
  const corner = card ? cardRadius[radius][vertical ? 1 : 0] : radiusClass[radius];
  // the line under card tabs, which the selected one covers
  const cardLine = card && (vertical ? "sb-tabs-line-end" : "sb-tabs-line");
  const listRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  const addRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const menu = overflow === "menu" && !vertical;
  const closable = (t: TabProps) => !!onClose && t.closable !== false && enabled(t);
  const ids = items.map((t) => t.id);
  const order = JSON.stringify(ids);
  // some tab must be reachable with Tab, also while the selected one is gone
  const reachable = ids.includes(selected) ? selected : firstKey;

  // the sliding cursor follows the selected tab
  const [cursor, setCursor] = useState<React.CSSProperties | null>(null);
  const [animate, setAnimate] = useState(false);
  const [crowded, setCrowded] = useState(false);
  const places = useRef(new Map<string, number>());
  const slideFrom = useRef(new Map<string, number>());
  useIsomorphicLayoutEffect(() => {
    const el = tabRefs.current.get(selected);
    const list = listRef.current;
    slideFrom.current = new Map(places.current);
    if (!el || !list) return;
    const place = () => {
      // where the "more" button stands doesn't count as missing room
      const spare = moreRef.current ? moreRef.current.offsetWidth + 8 : 0;
      setCrowded(menu && list.scrollWidth > list.clientWidth + spare + 1);
      tabRefs.current.forEach((tab, key) =>
        places.current.set(key, vertical ? boxOf(tab).offsetTop : boxOf(tab).offsetLeft),
      );
      const box = boxOf(el);
      setCursor(
        underlined
          ? vertical
            ? { top: box.offsetTop, height: box.offsetHeight, left: 0, width: 2 }
            : { left: box.offsetLeft, width: box.offsetWidth, bottom: 0, height: 2 }
          : {
              left: box.offsetLeft,
              top: box.offsetTop,
              width: box.offsetWidth,
              height: box.offsetHeight,
            },
      );
    };
    place();
    if (typeof ResizeObserver === "undefined") return;
    // the tabs themselves too: with fullWidth they grow while the list keeps its size
    const ro = new ResizeObserver(place);
    ro.observe(list);
    tabRefs.current.forEach((tab) => ro.observe(tab));
    return () => ro.disconnect();
  }, [selected, underlined, vertical, order, fullWidth, size, variant, menu]);

  // A selected tab out of view scrolls in: only the list, never the page.
  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    const tab = tabRefs.current.get(selected);
    if (!list || !tab || vertical) return;
    const box = list.getBoundingClientRect();
    const own = tab.getBoundingClientRect();
    const by =
      own.left < box.left
        ? own.left - box.left - 8
        : own.right > box.right
          ? own.right - box.right + 8
          : 0;
    if (by) list.scrollLeft += by;
  }, [selected, order, vertical, crowded]);

  // Tabs that come and go: the rest slide over, and selection and focus move on.
  const known = useRef(ids);
  const closing = useRef<{ key: string; stay: boolean } | null>(null);
  const adding = useRef(false);

  useIsomorphicLayoutEffect(() => {
    const before = known.current;
    known.current = ids;
    const was = slideFrom.current;
    if (order === JSON.stringify(before)) return;
    if (animate && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
      tabRefs.current.forEach((tab, key) => {
        const old = was.get(key);
        const box = boxOf(tab);
        const by = (old ?? 0) - (vertical ? box.offsetTop : box.offsetLeft);
        if (old === undefined || !before.includes(key))
          box.animate?.({ opacity: [0, 1], scale: ["0.94", "1"] }, { duration: 160 });
        else if (by)
          box.animate?.(
            { translate: [vertical ? `0 ${by}px` : `${by}px 0`, "0 0"] },
            { duration: 200, easing: "cubic-bezier(0.2, 0, 0, 1)" },
          );
      });
    const added = ids.find((key) => !before.includes(key));
    if (adding.current && added !== undefined) {
      adding.current = false;
      if (selectedKey === undefined) setSelected(added);
    }
    if (!onClose) return;
    // the next one that is left, else the one before
    const near = (key: string) => {
      const at = before.indexOf(key);
      return [...before.slice(at + 1), ...before.slice(0, at).reverse()].find((k) =>
        items.some((t) => t.id === k && enabled(t)),
      );
    };
    let current: string | undefined = selected;
    if (before.includes(selected) && !ids.includes(selected)) {
      current = near(selected);
      if (current !== undefined) setSelected(current);
    }
    const closed = closing.current;
    if (!closed || ids.includes(closed.key)) return;
    closing.current = null;
    // only when the closed tab took the focus with it
    if (document.activeElement && document.activeElement !== document.body) return;
    const next = closed.stay ? near(closed.key) : current;
    (tabRefs.current.get(next ?? "") ?? addRef.current)?.focus();
    // runs when the list of tabs changes
  }, [order]);
  const close = (t: TabProps, keyboard = false) => {
    if (!closable(t)) return;
    closing.current = { key: t.id, stay: keyboard && t.id !== selected };
    onClose?.(t.id);
  };
  const [hidden, setHidden] = useState<string[]>([]);
  const findHidden = () => {
    const box = listRef.current?.getBoundingClientRect();
    if (!box) return;
    setHidden(
      ids.filter((key) => {
        const own = tabRefs.current.get(key)?.getBoundingClientRect();
        return !!own && (own.left < box.left - 1 || own.right > box.right + 1);
      }),
    );
  };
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
    // on a Mac the Delete key says Backspace
    if ((e.key === "Delete" || e.key === "Backspace") && closable(items[index])) {
      e.preventDefault();
      close(items[index], true);
      return;
    }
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

  const bar =
    !!onClose ||
    !!onAdd ||
    menu ||
    (startContent ?? false) !== false ||
    (endContent ?? false) !== false;
  const listClass = merge(
    cx(
      "relative flex",
      vertical ? "flex-col" : "flex-row",
      !vertical && (fullWidth ? "w-full" : !bar && "self-start"),
      !vertical && bar && (underlined || card) && "self-end",
      !bar && cardLine,
      variant === "solid" && cx("bg-default-100 p-1", listRadius[radius]),
      variant === "outlined" && cx("border-2 border-default-200 p-1", listRadius[radius]),
      underlined && !bar && (vertical ? "border-s border-divider" : "border-b border-divider"),
      !underlined && "gap-1",
      !vertical && "max-w-full overflow-x-auto sb-tabs-scroll",
      !vertical && bar && "min-w-0",
      !vertical && animate && "scroll-smooth",
    ),
    classNames?.tabList,
  );

  const current = items.find((t) => t.id === selected);
  const list = (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      aria-orientation={vertical ? "vertical" : "horizontal"}
      className={listClass}
      style={styles?.tabList}
    >
      {cursor && items.length > 0 && (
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
                    corner,
                    card
                      ? cx(
                          "border-divider bg-background",
                          vertical ? "border-y border-s" : "border-x border-t",
                        )
                      : variant === "light"
                        ? "bg-default-100"
                        : cursorColor[color],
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
        const canClose = closable(t);
        const textColor = isSel
          ? underlined || card
            ? lineText[color]
            : variant === "light"
              ? "text-foreground"
              : selectedText[color]
          : "text-default-600 hover:text-foreground";
        const tab = (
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
            aria-keyshortcuts={canClose ? "Delete" : undefined}
            tabIndex={t.id === reachable ? 0 : -1}
            disabled={!usable}
            onClick={() => setSelected(t.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={merge(
              cx(
                "sb sb-press relative z-10 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-medium transition-colors",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                sizeClass[size],
                canClose
                  ? cx("flex-1 pe-8", underlined && vertical ? "ps-4" : padStart[size])
                  : underlined && vertical
                    ? `ps-4 ${padEnd[size]}`
                    : padClass[size],
                underlined ? "rounded-none" : corner,
                fullWidth && !vertical && !canClose && "flex-1",
                vertical ? "justify-start" : "justify-center",
                textColor,

                !usable && "cursor-not-allowed opacity-50",
              ),
              classNames?.tab,
            )}
            style={styles?.tab}
          >
            {t.title}
          </button>
        );
        if (!canClose) return tab;
        return (
          // The close button is for the pointer: a tab list may hold only tabs.
          // The keyboard has Delete, and screen readers the button after the list.
          <div
            key={t.id}
            role="presentation"
            className={cx(
              "relative flex shrink-0 items-center",
              fullWidth && !vertical && "flex-1",
            )}
            onMouseDown={(e) => {
              if (e.button === 1) e.preventDefault(); // no autoscroll
            }}
            onAuxClick={(e) => {
              if (e.button === 1) close(t);
            }}
          >
            {tab}
            <button
              type="button"
              aria-hidden
              tabIndex={-1}
              title={closeLabel}
              // the focus stays where it is
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => close(t)}
              className={merge(
                cx(
                  iconButton,
                  "relative z-20 -ms-7 me-1 size-6 [--sb-touch:32px] opacity-70 hover:opacity-100",
                  textColor,
                ),
                classNames?.closeButton,
              )}
              style={styles?.closeButton}
            >
              {closeIcon ?? <Icon d="M4.5 4.5l7 7M11.5 4.5l-7 7" />}
            </button>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      ref={ref}
      className={merge(
        cx("sb flex min-w-0", vertical ? "flex-row items-start gap-4" : "flex-col gap-3"),
        className,
        classNames?.base,
      )}
      style={styles?.base}
    >
      {bar ? (
        <div
          className={merge(
            cx(
              "relative flex",
              vertical
                ? "shrink-0 flex-col items-start gap-1"
                : "w-full min-w-0 items-center gap-2",
              underlined && (vertical ? "border-s border-divider" : "border-b border-divider"),
              cardLine,
            ),
            classNames?.bar,
          )}
          style={styles?.bar}
        >
          {startContent}
          {list}
          {current && closable(current) && (
            <button
              type="button"
              id={`${baseId}-close`}
              tabIndex={-1}
              aria-label={closeLabel}
              aria-labelledby={`${baseId}-close ${tabId(current.id)}`}
              onClick={() => close(current)}
              className="sr-only"
            />
          )}
          {crowded && items.length > 0 && (
            <Dropdown
              items={items
                .filter((t) => hidden.includes(t.id))
                .map((t) => ({
                  key: t.id,
                  label: t["aria-label"] ?? t.title,
                  disabled: !enabled(t),
                }))}
              onAction={setSelected}
              onOpenChange={(open) => open && findHidden()}
              placement="bottom-end"
              className="max-h-80 overflow-y-auto"
            >
              <button
                ref={moreRef}
                type="button"
                aria-label={moreLabel}
                className={merge(cx(iconButton, barButton), classNames?.moreButton)}
                style={styles?.moreButton}
              >
                {moreIcon ?? <Icon d="M3.5 8h.01M8 8h.01M12.5 8h.01" />}
              </button>
            </Dropdown>
          )}
          {onAdd && (
            <button
              ref={addRef}
              type="button"
              aria-label={addLabel}
              disabled={isDisabled}
              onClick={() => {
                adding.current = true;
                onAdd();
              }}
              className={merge(cx(iconButton, barButton), classNames?.addButton)}
              style={styles?.addButton}
            >
              {addIcon ?? <Icon d="M8 3.5v9M3.5 8h9" />}
            </button>
          )}
          {endContent != null && endContent !== false && (
            <div className={cx("shrink-0", !vertical && "ms-auto")}>{endContent}</div>
          )}
        </div>
      ) : (
        list
      )}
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
