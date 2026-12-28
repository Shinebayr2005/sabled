import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { t, useWords } from "../../utils/locale";

type Color = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

/** Inner parts of Banner that `classNames` can style. */
export type BannerSlot = "base" | "icon" | "content" | "action";

export interface BannerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  /** A link or button at the end. */
  action?: React.ReactNode;
  color?: Color;
  /** `solid` for strong announcements, `flat` for quieter ones. */
  variant?: "solid" | "flat";
  /** Show a close button. */
  onClose?: () => void;
  /** Stick to the top of the page. */
  sticky?: boolean;
  classNames?: Partial<Record<BannerSlot, string>>;
  styles?: Partial<Record<BannerSlot, React.CSSProperties>>;
}

const solid: Record<Color, string> = {
  default: "bg-default-900 text-default-50",
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  danger: "bg-danger text-danger-foreground",
};
const flat: Record<Color, string> = {
  default: "bg-default-100 text-foreground",
  primary: "bg-primary-50 text-primary-800",
  secondary: "bg-secondary-50 text-secondary-800",
  success: "bg-success-50 text-success-800",
  warning: "bg-warning-50 text-warning-800",
  danger: "bg-danger-50 text-danger-800",
};

/** A full-width notice across the top of a page (announcements, outages, cookie notes). */
const Banner = forwardRef<HTMLDivElement, BannerProps>(
  (
    {
      title,
      children,
      icon,
      action,
      color = "primary",
      variant = "solid",
      onClose,
      sticky = false,
      className,
      classNames,
      styles,
      ...props
    },
    ref,
  ) => {
    useWords();
    return (
      <div
        ref={ref}
        role="region"
        aria-label={typeof title === "string" ? title : t("Announcement")}
        className={merge(
          cx(
            "sb z-30 flex w-full items-center gap-3 px-4 py-2.5 text-sm",
            variant === "solid" ? solid[color] : flat[color],
            sticky && "sticky top-0",
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <div className="mx-auto flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
          {icon && (
            <span
              className={merge("flex shrink-0 [&>svg]:size-4", classNames?.icon)}
              style={styles?.icon}
            >
              {icon}
            </span>
          )}
          <p className={merge("m-0 min-w-0", classNames?.content)} style={styles?.content}>
            {title && <strong className="font-semibold">{title}</strong>}
            {title && children && (
              <span aria-hidden className="mx-2 opacity-50">
                ·
              </span>
            )}
            {children}
          </p>
          {action && (
            <span
              className={merge(
                "shrink-0 font-semibold [&_a]:underline [&_a]:underline-offset-2",
                classNames?.action,
              )}
              style={styles?.action}
            >
              {action}
            </span>
          )}
        </div>
        {onClose && (
          <button
            type="button"
            aria-label={t("Dismiss")}
            onClick={onClose}
            className="sb sb-press sb-press-sm inline-flex size-7 shrink-0 items-center justify-center rounded-md opacity-80 transition hover:bg-current/15 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </div>
    );
  },
);
Banner.displayName = "Banner";
export default Banner;
