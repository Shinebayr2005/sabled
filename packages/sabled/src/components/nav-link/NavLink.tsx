import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId, useState } from "react";
import { cx } from "../../utils/cx";
import Collapse from "../collapse/Collapse";
import { Icon } from "../../utils/icons";

type Color = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

export interface NavLinkProps extends Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  "children"
> {
  classNames?: Partial<
    Record<"icon" | "content" | "label" | "description" | "toggle" | "children", string>
  >;
  styles?: Partial<
    Record<
      "icon" | "content" | "label" | "description" | "toggle" | "children",
      React.CSSProperties
    >
  >;

  label: React.ReactNode;
  /** Smaller text under the label. */
  description?: React.ReactNode;
  href?: string;
  /** The current page: highlighted and `aria-current="page"`. */
  active?: boolean;
  icon?: React.ReactNode;
  /** Shown at the end, e.g. a Badge count. */
  end?: React.ReactNode;
  color?: Color;
  /** `light` tints the background; `filled` uses the solid colour. */
  variant?: "light" | "filled" | "subtle";
  disabled?: boolean;
  /** Nested links: the row becomes a toggle. */
  children?: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Icon only, centred (collapsed sidebars). */
  compact?: boolean;
  /** Render with your router. Receives the anchor props. */
  renderLink?: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => React.ReactNode;
}

const light: Record<Color, string> = {
  default: "bg-default-100 text-foreground",
  primary: "bg-primary/10 text-primary-700",
  secondary: "bg-secondary/10 text-secondary-700",
  success: "bg-success/10 text-success-700",
  warning: "bg-warning/15 text-warning-800",
  danger: "bg-danger/10 text-danger-700",
};
const filled: Record<Color, string> = {
  default: "bg-default-800 text-default-50",
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  danger: "bg-danger text-danger-foreground",
};

/** A sidebar link with icon, description, active state and nested links. */
const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(
  (
    {
      classNames,
      styles,
      label,
      description,
      href,
      active = false,
      icon,
      end,
      color = "primary",
      variant = "light",
      disabled = false,
      children,
      defaultOpen = false,
      open: openProp,
      onOpenChange,
      renderLink,
      compact = false,
      className,
      onClick,
      ...props
    },
    ref,
  ) => {
    const [inner, setInner] = useState(defaultOpen);
    const open = openProp ?? inner;
    const id = useId();
    const nested = children != null && children !== false;
    const row = cx(
      "sb group flex w-full items-center gap-3 rounded-lg py-2 text-start text-sm transition-[padding,background-color,color,scale] duration-200 outline-none active:scale-[0.985] motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-focus",
      active
        ? variant === "filled"
          ? filled[color]
          : variant === "subtle"
            ? "font-semibold text-foreground"
            : light[color]
        : "text-default-700 hover:bg-default-100 hover:text-foreground",
      // compact keeps the icon left-aligned but pads it to the middle, so a
      // collapsing sidebar glides it there instead of snapping
      // a Sidebar sets --sb-navlink-ps so open and collapsed share one column
      compact
        ? "overflow-hidden ps-[var(--sb-navlink-ps,calc(50%-9px))] pe-0"
        : "ps-[var(--sb-navlink-ps,0.75rem)] pe-3",
      active && "font-medium",
      disabled && "pointer-events-none opacity-50",
      className,
    );
    const inside = (
      <>
        {icon && (
          <span
            className={cx("flex shrink-0 [&>svg]:size-[18px]", classNames?.icon)}
            style={styles?.icon}
          >
            {icon}
          </span>
        )}
        <span
          className={cx(
            "flex min-w-0 flex-1 flex-col transition-opacity duration-150",
            compact && "opacity-0",
            classNames?.content,
          )}
          style={styles?.content}
        >
          <span className={cx("truncate", classNames?.label)} style={styles?.label}>
            {label}
          </span>
          {description && (
            <span
              className={cx(
                "truncate text-xs",
                active && variant === "filled" ? "opacity-80" : "text-default-600",
                classNames?.description,
              )}
              style={styles?.description}
            >
              {description}
            </span>
          )}
        </span>
        {!compact && end}
        {nested && !compact && (
          <Icon
            name="chevronRight"
            size={14}
            className={cx(
              "shrink-0 transition-transform duration-200 rtl:rotate-180",
              open && "rotate-90 rtl:rotate-90",
            )}
          />
        )}
      </>
    );
    if (nested)
      return (
        <div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            disabled={disabled}
            onClick={() => {
              setInner(!open);
              onOpenChange?.(!open);
            }}
            className={cx(row, classNames?.toggle)}
            style={styles?.toggle}
          >
            {inside}
          </button>
          <Collapse open={!!open} id={id} keepMounted={false}>
            <div
              className={cx(
                "ms-5 mt-0.5 flex flex-col gap-0.5 border-s border-default-200 ps-2",
                classNames?.children,
              )}
              style={styles?.children}
            >
              {children}
            </div>
          </Collapse>
        </div>
      );
    const a = {
      href: disabled ? undefined : href,
      "aria-current": active ? ("page" as const) : undefined,
      "aria-disabled": disabled || undefined,
      onClick,
      className: row,
      ...props,
    };
    if (renderLink) return <>{renderLink({ ...a, children: inside })}</>;
    // no href: an in-app action (state-driven pages). An <a> without href is
    // not focusable, so render a real button that keyboards can reach.
    if (!href) {
      const { href: _href, ...rest } = a;
      return (
        <button
          ref={ref as unknown as React.Ref<HTMLButtonElement>}
          type="button"
          disabled={disabled}
          {...(rest as unknown as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        >
          {inside}
        </button>
      );
    }
    return (
      <a ref={ref} {...a}>
        {inside}
      </a>
    );
  },
);
NavLink.displayName = "NavLink";
export default NavLink;
