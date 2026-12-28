import "../../styles/base.css";
import "./styles.css";
import React, { createContext, forwardRef, useContext, useEffect, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import type { SbColor } from "../../utils/props";
import { t, useWords } from "../../utils/locale";

export type FloatPosition = "bottom-end" | "bottom-start" | "top-end" | "top-start";

const InGroup = createContext(false);

const place: Record<FloatPosition, string> = {
  "bottom-end": "bottom-[var(--sb-fb-y)] end-[var(--sb-fb-x)]",
  "bottom-start": "bottom-[var(--sb-fb-y)] start-[var(--sb-fb-x)]",
  "top-end": "top-[var(--sb-fb-y)] end-[var(--sb-fb-x)]",
  "top-start": "top-[var(--sb-fb-y)] start-[var(--sb-fb-x)]",
};
const tone: Record<SbColor, string> = {
  default: "bg-content1 text-foreground border border-default-200 hover:bg-default-100",
  primary: "bg-primary text-primary-foreground hover:opacity-90",
  secondary: "bg-secondary text-secondary-foreground hover:opacity-90",
  success: "bg-success text-success-foreground hover:opacity-90",
  warning: "bg-warning text-warning-foreground hover:opacity-90",
  danger: "bg-danger text-danger-foreground hover:opacity-90",
};

export interface FloatButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  classNames?: Partial<Record<"badge" | "base", string>>;
  styles?: Partial<Record<"badge" | "base", React.CSSProperties>>;

  icon?: React.ReactNode;
  /** Short text under the icon (square shape) or beside it (when `extended`). */
  description?: React.ReactNode;
  color?: SbColor;
  shape?: "circle" | "square";
  /** Pill with icon and text side by side. */
  extended?: boolean;
  position?: FloatPosition;
  /** Distance from the corner: [x, y] in px. Default [24, 24]. */
  offset?: [number, number];
  /** Small dot or number in the corner. Decorative: put the count in `aria-label` too, e.g. "Chat, 3 unread". */
  badge?: React.ReactNode;
  /** Render as a link. */
  href?: string;
}

/**
 * A button that floats over the page in a corner (help, chat, compose).
 * Inside a FloatButtonGroup it stacks with the others instead.
 */
const FloatButton = forwardRef<HTMLButtonElement, FloatButtonProps>(
  (
    {
      classNames,
      styles,
      icon,
      description,
      color = "primary",
      shape = "circle",
      extended = false,
      position = "bottom-end",
      offset = [24, 24],
      badge,
      className,
      style,
      children,
      type = "button",
      href,
      ...props
    },
    ref,
  ) => {
    const grouped = useContext(InGroup);
    const cls = merge(
      cx(
        "sb sb-press relative inline-flex shrink-0 items-center justify-center font-medium shadow-large focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        !grouped && "fixed z-[900]",
        !grouped && place[position],
        extended
          ? "h-12 gap-2 rounded-full px-5 text-sm"
          : shape === "circle"
            ? "size-12 gap-2 rounded-full"
            : cx(
                "min-h-12 w-12 rounded-xl text-[10px]",
                description ? "flex-col gap-0.5 py-1.5" : "gap-2",
              ),
        tone[color],
      ),
      className,
    );
    const st = {
      ...(!grouped && { "--sb-fb-x": `${offset[0]}px`, "--sb-fb-y": `${offset[1]}px` }),
      ...style,
    } as React.CSSProperties;
    const body = (
      <>
        {icon}
        {(extended || shape === "square") && description && <span>{description}</span>}
        {children}
        {badge != null && badge !== false && (
          <span
            aria-hidden
            className={merge(
              "absolute -end-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold text-danger-foreground ring-2 ring-background",
              classNames?.badge,
            )}
            style={styles?.badge}
          >
            {badge === true ? "" : badge}
          </span>
        )}
      </>
    );
    if (href)
      return (
        <a
          href={href}
          className={merge(cx(cls), classNames?.base)}
          style={{ ...st, ...styles?.base }}
          {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {body}
        </a>
      );
    return (
      <button
        ref={ref}
        type={type}
        className={merge(cx(cls), classNames?.base)}
        style={{ ...st, ...styles?.base }}
        {...props}
      >
        {body}
      </button>
    );
  },
);
FloatButton.displayName = "FloatButton";

export interface FloatButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  classNames?: Partial<Record<"base" | "icon" | "items", string>>;
  styles?: Partial<Record<"base" | "icon" | "items", React.CSSProperties>>;

  position?: FloatPosition;
  offset?: [number, number];
  /** Collapse behind one button that opens the group on click. */
  trigger?: boolean;
  /** Icon of the trigger (default a plus that turns into ×). */
  triggerIcon?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Colour of the trigger. Default primary. */
  color?: SbColor;
  /** Accessible name of the trigger. Default "Actions". */
  triggerLabel?: string;
}

/** A column of FloatButtons in one corner, optionally behind a + trigger. */
export const FloatButtonGroup = forwardRef<HTMLDivElement, FloatButtonGroupProps>(
  (
    {
      classNames,
      styles,
      position = "bottom-end",
      offset = [24, 24],
      trigger = false,
      triggerIcon,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      color,
      triggerLabel = t("Actions"),
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [inner, setInner] = useState(defaultOpen);
    const open = openProp ?? inner;
    const setOpen = (v: boolean) => {
      setInner(v);
      onOpenChange?.(v);
    };
    const top = position.startsWith("top");
    useEffect(() => {
      if (!open || !trigger) return;
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setInner(false);
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [open, trigger]);
    return (
      <InGroup.Provider value={true}>
        <div
          ref={ref}
          className={merge(
            cx(
              "sb fixed z-[900] flex items-center gap-3",
              top ? "flex-col" : "flex-col-reverse",
              place[position],
            ),
            className,
            classNames?.base,
          )}
          style={{
            ...({
              "--sb-fb-x": `${offset[0]}px`,
              "--sb-fb-y": `${offset[1]}px`,
              ...style,
            } as React.CSSProperties),
            ...styles?.base,
          }}
          {...props}
        >
          {trigger && (
            <FloatButton
              color={color ?? "primary"}
              aria-label={triggerLabel}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              icon={
                triggerIcon ?? (
                  <span
                    className={merge(
                      cx("transition-transform duration-200", open && "rotate-45"),
                      classNames?.icon,
                    )}
                    style={styles?.icon}
                  >
                    <Icon name="plus" size={20} />
                  </span>
                )
              }
            />
          )}
          {(!trigger || open) && (
            <div
              className={merge(
                cx(
                  "flex items-center gap-3",
                  top ? "flex-col" : "flex-col-reverse",
                  trigger && "sb-fb-menu",
                ),
                classNames?.items,
              )}
              style={styles?.items}
            >
              {children}
            </div>
          )}
        </div>
      </InGroup.Provider>
    );
  },
);
FloatButtonGroup.displayName = "FloatButtonGroup";

export interface BackTopProps extends Omit<FloatButtonProps, "onClick"> {
  /** Show after scrolling this far, in px. Default 400. */
  visibilityHeight?: number;
  /** Element to watch and scroll (default the window). */
  target?: () => HTMLElement | Window | null;
  onClick?: () => void;
}

/** "Back to top" FloatButton that appears once the page is scrolled down. */
export const BackTop = forwardRef<HTMLButtonElement, BackTopProps>(
  ({ visibilityHeight = 400, target, onClick, ...props }, ref) => {
    useWords();
    const [show, setShow] = useState(false);
    useEffect(() => {
      const t = target?.() ?? window;
      const read = () =>
        setShow((t === window ? window.scrollY : (t as HTMLElement).scrollTop) > visibilityHeight);
      read();
      t.addEventListener("scroll", read, { passive: true });
      return () => t.removeEventListener("scroll", read);
    }, [target, visibilityHeight]);
    if (!show) return null;
    return (
      <FloatButton
        ref={ref}
        color={props.color ?? "default"}
        aria-label={t("Back to top")}
        icon={<Icon name="arrowUp" size={20} />}
        className="sb-fb-menu"
        onClick={() => {
          const t = target?.() ?? window;
          const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
          t.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
          onClick?.();
        }}
        {...props}
      />
    );
  },
);
BackTop.displayName = "BackTop";

export default FloatButton;
