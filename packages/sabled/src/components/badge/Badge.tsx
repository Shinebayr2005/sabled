import { cx, merge } from "../../utils/cx";
import "../../styles/base.css";
import "../../styles/motion.css";
import "./styles.css";
import React, { forwardRef, useEffect, useRef } from "react";

export type BadgeVariant = "solid" | "flat" | "faded" | "shadow" | "outlined";
export type BadgeColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";
export type BadgeSize = "sm" | "md" | "lg";
export type BadgeRadius = "none" | "sm" | "md" | "lg" | "full";
export type BadgePlacement = "top-right" | "top-left" | "bottom-right" | "bottom-left";

/** Inner parts of Badge that `classNames` can style. */
export type BadgeSlot = "base" | "badge";

export interface BadgeProps {
  /** Extra classes for inner parts (`className` styles the badge). */
  classNames?: Partial<Record<BadgeSlot, string>>;
  styles?: Partial<Record<BadgeSlot, React.CSSProperties>>;
  children?: React.ReactNode;
  variant?: BadgeVariant;
  color?: BadgeColor;
  size?: BadgeSize;
  radius?: BadgeRadius;
  className?: string;
  content?: React.ReactNode;
  showOutline?: boolean;
  oneChar?: boolean;
  dot?: boolean;
  placement?: BadgePlacement;
  invisible?: boolean;
  disableAnimation?: boolean;
  /** Numbers above this show as "max+", e.g. `max={99}` turns 120 into "99+". */
  max?: number;
  /** A ring spreads from the badge: something is live or running. */
  processing?: boolean;
  /** Show the badge when `content` is 0. Set false to hide it (antd default). */
  showZero?: boolean;
}

const waveColor: Record<BadgeColor, string> = {
  default: "border-default-500",
  primary: "border-primary",
  secondary: "border-secondary",
  success: "border-success",
  warning: "border-warning",
  danger: "border-danger",
};

const Badge = forwardRef<HTMLElement, BadgeProps>(function Badge(
  {
    children,
    variant = "solid",
    color = "default",
    size = "md",
    radius = "md",
    className = "",
    classNames,
    styles,
    content,
    showOutline = false,
    oneChar: isOneChar = false,
    dot: isDotProp = false,
    placement = "top-right",
    invisible: isInvisible = false,
    disableAnimation = false,
    max,
    showZero = true,
    processing: isProcessing = false,
  },
  ref,
) {
  // An empty string renders a dot (HeroUI behaviour), e.g. an "online" indicator.
  const isDot = isDotProp || content === "";

  // isOneChar: a perfect circle/square for single characters or icons.
  const oneCharClasses = {
    sm: "h-5 w-5 min-w-5 px-0 text-xs",
    md: "h-6 w-6 min-w-6 px-0 text-sm",
    lg: "h-7 w-7 min-w-7 px-0 text-sm",
  };

  const sizeClasses = {
    sm: isDot ? "w-2 h-2 min-w-[8px] min-h-[8px]" : "h-5 min-w-[20px] px-1 text-xs",
    md: isDot ? "w-2.5 h-2.5 min-w-[10px] min-h-[10px]" : "h-6 min-w-[24px] px-1.5 text-sm",
    lg: isDot ? "w-3 h-3 min-w-[12px] min-h-[12px]" : "h-7 min-w-[28px] px-2 text-sm",
  };

  const radiusClasses = {
    none: "rounded-none",
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    full: "rounded-full",
  };

  const colorClasses = {
    default: {
      solid: "bg-default-600 text-default-50",
      flat: "bg-default-100 text-default-700",
      faded: "bg-default-50 text-default-600 border border-default-200",
      shadow: "bg-default-600 text-default-50 shadow-lg shadow-default-500/25",
      outlined: "bg-transparent text-default-600 border-2 border-default-300",
    },
    primary: {
      solid: "bg-primary text-primary-foreground",
      flat: "bg-primary/10 text-primary-700",
      faded: "bg-primary/5 text-primary-700 border border-primary/20",
      shadow: "bg-primary text-primary-foreground shadow-lg shadow-primary/25",
      outlined: "bg-transparent text-primary-700 border-2 border-primary",
    },
    secondary: {
      solid: "bg-secondary text-secondary-foreground",
      flat: "bg-secondary-100 text-secondary-700",
      faded: "bg-secondary-50 text-secondary-700 border border-secondary-200",
      shadow: "bg-secondary text-secondary-foreground shadow-lg shadow-secondary/25",
      outlined: "bg-transparent text-secondary-700 border-2 border-secondary-300",
    },
    success: {
      solid: "bg-success text-success-foreground",
      flat: "bg-success-100 text-success-700",
      faded: "bg-success-50 text-success-700 border border-success-200",
      shadow: "bg-success text-success-foreground shadow-lg shadow-success/25",
      outlined: "bg-transparent text-success-700 border-2 border-success-300",
    },
    warning: {
      solid: "bg-warning text-warning-foreground",
      flat: "bg-warning-100 text-warning-700",
      faded: "bg-warning-50 text-warning-700 border border-warning-200",
      shadow: "bg-warning text-warning-foreground shadow-lg shadow-warning/25",
      outlined: "bg-transparent text-warning-700 border-2 border-warning-300",
    },
    danger: {
      solid: "bg-danger text-danger-foreground",
      flat: "bg-danger-100 text-danger-700",
      faded: "bg-danger-50 text-danger-700 border border-danger-200",
      shadow: "bg-danger text-danger-foreground shadow-lg shadow-danger/25",
      outlined: "bg-transparent text-danger-700 border-2 border-danger-300",
    },
  };

  const placementClasses = {
    "top-right": "top-0 right-0 translate-x-1/3 -translate-y-1/3",
    "top-left": "top-0 left-0 -translate-x-1/3 -translate-y-1/3",
    "bottom-right": "bottom-0 right-0 translate-x-1/3 translate-y-1/3",
    "bottom-left": "bottom-0 left-0 -translate-x-1/3 translate-y-1/3",
  };

  const baseClasses = isDot
    ? `inline-block ${radiusClasses.full}`
    : `inline-flex items-center justify-center font-medium ${radiusClasses[radius]}`;

  const animationClasses = !disableAnimation
    ? "transition-transform duration-200 hover:scale-105"
    : "";

  const outlineClasses = showOutline ? "ring-2 ring-content1 ring-offset-2" : "";

  const badgeContent =
    content === undefined
      ? children
      : typeof content === "number" && max !== undefined && content > max
        ? `${max}+`
        : content;
  const hidden = isInvisible || (content === 0 && !showZero);
  // a changed count pops the badge in again; the first render stays still so a page of badges doesn't bounce
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);
  const pop = mounted.current && !disableAnimation ? "sb-pop" : "";

  const wave = isProcessing && !disableAnimation && (
    <span
      aria-hidden
      className={cx("sb-badge-wave", isDot && "sb-badge-wave-dot", waveColor[color])}
    />
  );

  // If badge is used as wrapper (with children)
  if (children && content !== undefined) {
    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        className={merge("relative inline-flex z-10", classNames?.base)}
        style={styles?.base}
      >
        {children}
        {!hidden && (
          <span
            key={String(badgeContent)}
            className={merge(
              `sb ${pop}
              absolute
              ${baseClasses}
              ${isOneChar && !isDot ? oneCharClasses[size] : sizeClasses[size]}
              ${colorClasses[color][variant]}
              ${placementClasses[placement]}
              ${animationClasses}
              ${outlineClasses}
              z-10`,
              className,
              classNames?.badge,
            )
              .replace(/\s+/g, " ")
              .trim()}
            style={styles?.badge}
          >
            {wave}
            {!isDot && badgeContent}
          </span>
        )}
      </div>
    );
  }

  // Standalone badge
  if (hidden) return null;
  return (
    <span
      key={String(badgeContent)}
      ref={ref as React.Ref<HTMLSpanElement>}
      className={merge(
        `sb ${pop}
        ${isProcessing ? "relative" : ""}
        ${baseClasses}
        ${isOneChar && !isDot ? oneCharClasses[size] : sizeClasses[size]}
        ${colorClasses[color][variant]}
        ${animationClasses}
        ${outlineClasses}`,
        className,
        classNames?.badge,
      )
        .replace(/\s+/g, " ")
        .trim()}
      style={styles?.badge}
    >
      {wave}
      {!isDot && badgeContent}
    </span>
  );
});

Badge.displayName = "Badge";

export default Badge;
