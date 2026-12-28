import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { numberFormat } from "../../utils/intl";
import { cx, merge } from "../../utils/cx";
import { finite, fractionOf } from "../../utils/finite";
import { t as word, useWords } from "../../utils/locale";

export type Color = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

export const stroke: Record<Color, string> = {
  default: "text-default-500",
  primary: "text-primary",
  secondary: "text-secondary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

export interface CircularProgressProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  classNames?: Partial<
    Record<"base" | "wrapper" | "svg" | "track" | "fill" | "value" | "label", string>
  >;
  styles?: Partial<
    Record<"base" | "wrapper" | "svg" | "track" | "fill" | "value" | "label", React.CSSProperties>
  >;

  value?: number;
  minValue?: number;
  maxValue?: number;
  /** Spin without a value. */
  indeterminate?: boolean;
  /** Diameter in px. Default 56. */
  size?: number;
  /** Ring width in px. Default size / 10. */
  thickness?: number;
  color?: Color;
  /** Show the percentage in the middle. */
  showValue?: boolean;
  /** Custom centre content (replaces the percentage). */
  children?: React.ReactNode;
  /** Visible label under the ring; also the accessible name. */
  label?: React.ReactNode;
  "aria-label"?: string;
  formatOptions?: Intl.NumberFormatOptions;
}

/** Progress as a ring (uploads, scores, quotas). role="progressbar". */
const CircularProgress = forwardRef<HTMLDivElement, CircularProgressProps>(
  (
    {
      classNames,
      styles,
      value = 0,
      minValue = 0,
      maxValue = 100,
      indeterminate = false,
      size = 56,
      thickness,
      color = "primary",
      showValue = false,
      children,
      label,
      "aria-label": ariaLabel,
      formatOptions = { style: "percent" },
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const t = thickness ?? Math.max(3, size / 10);
    const r = (size - t) / 2;
    const c = 2 * Math.PI * r;
    const min = finite(minValue);
    const max = finite(maxValue, 100);
    const now = finite(value, min);
    const pct = fractionOf(now, min, max);
    const text = numberFormat(undefined, formatOptions).format(pct);
    return (
      <div
        ref={ref}
        role="progressbar"
        aria-label={
          ariaLabel ?? (typeof label === "string" ? label : undefined) ?? word("Progress")
        }
        aria-valuemin={indeterminate ? undefined : min}
        aria-valuemax={indeterminate ? undefined : max}
        aria-valuenow={indeterminate ? undefined : now}
        aria-valuetext={indeterminate ? undefined : text}
        className={merge(
          "sb inline-flex flex-col items-center gap-1.5",
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <span
          className={merge("relative inline-flex", classNames?.wrapper)}
          style={{ width: size, height: size, ...styles?.wrapper }}
        >
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className={merge(
              cx(
                "-rotate-90",
                indeterminate && "animate-spin motion-reduce:animate-[spin_3s_linear_infinite]",
              ),
              classNames?.svg,
            )}
            style={styles?.svg}
            aria-hidden
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              strokeWidth={t}
              className={merge("stroke-default-200", classNames?.track)}
              style={styles?.track}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              strokeWidth={t}
              strokeLinecap="round"
              stroke="currentColor"
              strokeDasharray={c}
              strokeDashoffset={indeterminate ? c * 0.75 : c * (1 - pct)}
              className={merge(
                cx(
                  "transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none",
                  stroke[color],
                ),
                classNames?.fill,
              )}
              style={styles?.fill}
            />
          </svg>
          {(children ?? (showValue && !indeterminate)) && (
            <span
              aria-hidden
              className={merge(
                "absolute inset-0 flex items-center justify-center font-semibold text-foreground tabular-nums",
                classNames?.value,
              )}
              style={{ fontSize: Math.max(10, size / 4.5), ...styles?.value }}
            >
              {children ?? text}
            </span>
          )}
        </span>
        {label && (
          <span
            className={merge("text-sm text-default-600", classNames?.label)}
            style={styles?.label}
          >
            {label}
          </span>
        )}
      </div>
    );
  },
);
CircularProgress.displayName = "CircularProgress";

export default CircularProgress;
