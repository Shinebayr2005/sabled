import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import type { SbColor } from "../../utils/props";
import { t, useWords } from "../../utils/locale";

export type AlertColor = SbColor;
export type AlertVariant = "flat" | "solid" | "outlined";
export type AlertRadius = "none" | "sm" | "md" | "lg";

/** Inner parts of Alert that `classNames` can style. */
export type AlertSlot = "base" | "icon" | "title" | "description" | "action" | "closeButton";

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "color"> {
  title?: React.ReactNode;
  /** Longer text under the title. `children` works too. */
  description?: React.ReactNode;
  children?: React.ReactNode;
  color?: AlertColor;
  variant?: AlertVariant;
  radius?: AlertRadius;
  /** Replace the icon that matches `color`. */
  icon?: React.ReactNode;
  hideIcon?: boolean;
  /** A button or link shown at the end, e.g. "Retry". */
  action?: React.ReactNode;
  /** Show a close button. The alert hides itself unless `visible` is controlled. */
  closable?: boolean;
  onClose?: () => void;
  /** Control visibility yourself (pair with `onClose`). */
  visible?: boolean;
  /** Accessible name of the close button. */
  closeLabel?: string;
  /** Extra classes for inner parts (`className` styles the alert itself). */
  classNames?: Partial<Record<AlertSlot, string>>;
  styles?: Partial<Record<AlertSlot, React.CSSProperties>>;
}

const variantClass: Record<AlertVariant, Record<AlertColor, string>> = {
  flat: {
    default: "bg-default-100 text-default-800",
    primary: "bg-primary-50 text-primary-800",
    secondary: "bg-secondary-50 text-secondary-800",
    success: "bg-success-50 text-success-800",
    warning: "bg-warning-50 text-warning-800",
    danger: "bg-danger-50 text-danger-800",
  },
  solid: {
    default: "bg-default-700 text-default-50",
    primary: "bg-primary text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    success: "bg-success text-success-foreground",
    warning: "bg-warning text-warning-foreground",
    danger: "bg-danger text-danger-foreground",
  },
  outlined: {
    default: "border border-default-300 bg-content1 text-foreground",
    primary: "border border-primary-300 bg-content1 text-primary-700",
    secondary: "border border-secondary-300 bg-content1 text-secondary-700",
    success: "border border-success-300 bg-content1 text-success-700",
    warning: "border border-warning-300 bg-content1 text-warning-700",
    danger: "border border-danger-300 bg-content1 text-danger-700",
  },
};

const radiusClass: Record<AlertRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
};

const Svg = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" aria-hidden>
    {children}
  </svg>
);
const stroke = {
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const icons: Record<AlertColor, React.ReactNode> = {
  // info
  default: (
    <Svg>
      <circle cx="10" cy="10" r="7.25" {...stroke} />
      <path d="M10 9v4.5M10 6.5v.01" {...stroke} />
    </Svg>
  ),
  primary: null,
  secondary: null,
  success: (
    <Svg>
      <circle cx="10" cy="10" r="7.25" {...stroke} />
      <path d="M7 10.25l2 2 4-4.25" {...stroke} />
    </Svg>
  ),
  warning: (
    <Svg>
      <path d="M10 3.5l7 12.25H3L10 3.5z" {...stroke} />
      <path d="M10 8.5v3M10 13.75v.01" {...stroke} />
    </Svg>
  ),
  danger: (
    <Svg>
      <circle cx="10" cy="10" r="7.25" {...stroke} />
      <path d="M7.75 7.75l4.5 4.5m0-4.5l-4.5 4.5" {...stroke} />
    </Svg>
  ),
};
icons.primary = icons.default;
icons.secondary = icons.default;

/** An inline message about the page or a task: info, success, warning or error. */
const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      title,
      description,
      children,
      color = "default",
      variant = "flat",
      radius = "lg",
      icon,
      hideIcon = false,
      action,
      closable: isClosable = false,
      onClose,
      visible: isVisible,
      closeLabel = t("Close"),
      className,
      classNames,
      styles,
      role,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [open, setOpen] = useState(true);
    if (!(isVisible ?? open)) return null;

    const body = description ?? children;
    const close = () => {
      if (isVisible === undefined) setOpen(false);
      onClose?.();
    };

    return (
      <div
        ref={ref}
        // urgent colors interrupt, the rest wait their turn
        role={role ?? (color === "danger" || color === "warning" ? "alert" : "status")}
        className={merge(
          cx(
            "sb flex w-full items-start gap-3 px-4 py-3 text-small",
            variantClass[variant][color],
            radiusClass[radius],
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {!hideIcon && (
          <span className={merge("mt-px flex shrink-0", classNames?.icon)} style={styles?.icon}>
            {icon ?? icons[color]}
          </span>
        )}
        <div className="min-w-0 flex-1">
          {title && (
            <div
              className={merge("font-semibold leading-5", classNames?.title)}
              style={styles?.title}
            >
              {title}
            </div>
          )}
          {body && (
            <div
              className={merge(
                cx("leading-5", title && "mt-0.5", variant !== "solid" && title && "opacity-85"),
                classNames?.description,
              )}
              style={styles?.description}
            >
              {body}
            </div>
          )}
        </div>
        {action && (
          <div className={merge("shrink-0 self-center", classNames?.action)} style={styles?.action}>
            {action}
          </div>
        )}
        {isClosable && (
          <button
            type="button"
            aria-label={closeLabel}
            onClick={close}
            className={merge(
              "sb sb-touch -me-1 inline-flex size-6 shrink-0 items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-focus",
              classNames?.closeButton,
            )}
            style={styles?.closeButton}
          >
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
              <path d="M4.5 4.5l7 7m0-7l-7 7" {...stroke} />
            </svg>
          </button>
        )}
      </div>
    );
  },
);

Alert.displayName = "Alert";

export default Alert;
