import { merge } from "../../utils/cx";
import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useRef, useState } from "react";
import { t, useWords } from "../../utils/locale";

type SpinnerSize = "xs" | "sm" | "md" | "lg" | "xl";
type SpinnerVariant = "dots" | "spinner" | "pulse" | "bars";
type SpinnerColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

/** Inner parts of Spinner that `classNames` can style. */
export type SpinnerSlot = "base" | "label" | "wrapper" | "content" | "overlay";

interface SpinnerProps {
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<SpinnerSlot, string>>;
  styles?: Partial<Record<SpinnerSlot, React.CSSProperties>>;
  size?: SpinnerSize;
  variant?: SpinnerVariant;
  color?: SpinnerColor;
  className?: string;
  label?: string;
  /** Content to cover: the spinner is shown on top of it while `spinning`. */
  children?: React.ReactNode;
  /** With children: show the overlay (default true). */
  spinning?: boolean;
  /** Wait this many ms before showing, so quick loads don't flash a spinner. */
  delay?: number;
  /** Accessible name when there is no visible label (default "Loading"). */
  "aria-label"?: string;
}

const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(function Spinner(
  {
    size = "md",
    variant = "spinner",
    color = "primary",
    className = "",
    label,
    children,
    spinning = true,
    delay = 0,
    "aria-label": ariaLabel = t("Loading"),
    classNames,
    styles,
  },
  ref,
) {
  useWords();
  // `delay`: only start showing once spinning has lasted this long.
  const [delayed, setDelayed] = useState(delay > 0);
  useEffect(() => {
    if (!spinning || delay <= 0) return;
    const t = setTimeout(() => setDelayed(false), delay);
    return () => {
      clearTimeout(t);
      setDelayed(true);
    };
  }, [spinning, delay]);
  const active = spinning && !(delay > 0 && delayed);
  // `inert` keeps covered content out of the tab order. Set on the DOM node,
  // since React 18 and 19 disagree on how to spell it as a prop.
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (contentRef.current) contentRef.current.inert = active;
  }, [active]);

  const sizeClasses = {
    xs: "w-4 h-4",
    sm: "w-5 h-5",
    md: "w-6 h-6",
    lg: "w-8 h-8",
    xl: "w-10 h-10",
  };

  const colorClasses = {
    default: "text-default-600",
    primary: "text-primary-600",
    secondary: "text-secondary-600",
    danger: "text-danger-500",
    success: "text-success-500",
    warning: "text-warning-500",
  };

  const dotSizes = {
    xs: "w-1 h-1",
    sm: "w-1.5 h-1.5",
    md: "w-2 h-2",
    lg: "w-2.5 h-2.5",
    xl: "w-3 h-3",
  };

  const barSizes = {
    xs: "w-0.5 h-3",
    sm: "w-0.5 h-4",
    md: "w-1 h-5",
    lg: "w-1 h-6",
    xl: "w-1.5 h-8",
  };

  const renderSpinner = () => {
    switch (variant) {
      case "dots":
        return (
          <div className="flex space-x-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`${dotSizes[size]} ${colorClasses[color]} bg-current rounded-full animate-bounce`}
                style={{
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: "0.6s",
                }}
              />
            ))}
          </div>
        );

      case "pulse":
        return (
          <div
            className={`${sizeClasses[size]} ${colorClasses[color]} bg-current rounded-full animate-pulse`}
            style={{
              animationDuration: "1s",
            }}
          />
        );

      case "bars":
        return (
          <div className="flex items-end space-x-1">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`${barSizes[size]} ${colorClasses[color]} bg-current rounded-sm animate-pulse`}
                style={{
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: "0.8s",
                }}
              />
            ))}
          </div>
        );

      case "spinner":
      default:
        return (
          <svg
            className={`${sizeClasses[size]} ${colorClasses[color]} animate-spin`}
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        );
    }
  };

  const indicator = (
    <div
      ref={children === undefined ? ref : undefined}
      role="status"
      aria-label={label ? undefined : ariaLabel}
      className={merge("sb inline-flex flex-col items-center", className, classNames?.base)}
      style={styles?.base}
    >
      <span aria-hidden="true" className="contents">
        {renderSpinner()}
      </span>
      {label && (
        <span
          className={merge(`mt-2 text-sm ${colorClasses[color]} font-medium`, classNames?.label)}
          style={styles?.label}
        >
          {label}
        </span>
      )}
    </div>
  );

  if (children === undefined) return active ? indicator : null;

  // Wrapper mode (antd Spin): dim the content and centre the spinner over it.
  return (
    <div
      ref={ref}
      className={merge("sb relative", classNames?.wrapper)}
      style={styles?.wrapper}
      aria-busy={active || undefined}
    >
      <div
        className={merge(
          `transition-opacity duration-200 ${active ? "opacity-50 pointer-events-none select-none" : ""}`,
          classNames?.content,
        )}
        style={styles?.content}
        ref={contentRef}
      >
        {children}
      </div>
      {active && (
        <div
          className={merge(
            "absolute inset-0 flex items-center justify-center",
            classNames?.overlay,
          )}
          style={styles?.overlay}
        >
          {indicator}
        </div>
      )}
    </div>
  );
});

Spinner.displayName = "Spinner";

export default Spinner;
