import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { t, useWords } from "../../utils/locale";

type Color = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

const tones: Record<Color, string> = {
  default: "bg-default-100 text-default-800",
  primary: "bg-primary/15 text-primary-700",
  secondary: "bg-secondary/15 text-secondary-700",
  success: "bg-success/15 text-success-700",
  warning: "bg-warning/20 text-warning-800",
  danger: "bg-danger/15 text-danger-700",
};
const sizes = {
  sm: "h-5 text-xs gap-1 ps-2",
  md: "h-6 text-xs gap-1 ps-2.5",
  lg: "h-7 text-sm gap-1.5 ps-3",
};
const ends = { sm: "pe-2", md: "pe-2.5", lg: "pe-3" };

export interface PillProps extends React.HTMLAttributes<HTMLSpanElement> {
  classNames?: Partial<Record<"base" | "label" | "closeButton", string>>;
  styles?: Partial<Record<"base" | "label" | "closeButton", React.CSSProperties>>;

  children: React.ReactNode;
  color?: Color;
  size?: "sm" | "md" | "lg";
  /** Show a remove button. */
  onRemove?: () => void;
  /** Name for the remove button. Default "Remove <children>". */
  removeLabel?: string;
  disabled?: boolean;
}

/** A small rounded value, e.g. a selected filter or tag. Compact, with an optional remove button. */
const Pill = forwardRef<HTMLSpanElement, PillProps>(
  (
    {
      classNames,
      styles,
      children,
      color = "default",
      size = "md",
      onRemove,
      removeLabel,
      disabled,
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    return (
      <span
        ref={ref}
        aria-disabled={disabled || undefined}
        className={merge(
          cx(
            "sb inline-flex max-w-full items-center rounded-full font-medium whitespace-nowrap",
            tones[color],
            sizes[size],
            onRemove ? "pe-1" : ends[size],
            disabled && "opacity-50",
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <span className={merge("truncate", classNames?.label)} style={styles?.label}>
          {children}
        </span>
        {onRemove && (
          <button
            type="button"
            disabled={disabled}
            aria-label={
              removeLabel ?? t("Remove {1}", typeof children === "string" ? children : "").trim()
            }
            onClick={onRemove}
            className={merge(
              "sb sb-press sb-press-sm [--sb-touch:32px] transition-colors inline-flex size-4 shrink-0 items-center justify-center rounded-full opacity-70 hover:bg-current/15 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-focus disabled:pointer-events-none",
              classNames?.closeButton,
            )}
            style={styles?.closeButton}
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </span>
    );
  },
);
Pill.displayName = "Pill";

export interface PillGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Gap between pills. Default "sm". */
  gap?: "xs" | "sm" | "md";
}
const gaps = { xs: "gap-1", sm: "gap-1.5", md: "gap-2.5" };

/** Lays pills out in a wrapping row. */
export const PillGroup = forwardRef<HTMLDivElement, PillGroupProps>(
  ({ children, gap = "sm", className, ...props }, ref) => (
    <div
      ref={ref}
      className={merge(cx("sb flex flex-wrap items-center", gaps[gap]), className)}
      {...props}
    >
      {children}
    </div>
  ),
);
PillGroup.displayName = "PillGroup";

export default Pill;
