import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId } from "react";
import { cx } from "../../utils/cx";

export interface MeterProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  minValue?: number;
  maxValue?: number;
  /** Visible label (also the accessible name). */
  label?: React.ReactNode;
  /** Show the value at the end of the label row. Default true. */
  showValue?: boolean;
  /** Below this, the value is "low". */
  low?: number;
  /** Above this, the value is "high". */
  high?: number;
  /** Where good is: "low", "high" or "middle". Picks the colour of each zone. Default "high". */
  optimum?: "low" | "middle" | "high";
  /** Force a colour instead of the zones. */
  color?: "default" | "primary" | "success" | "warning" | "danger";
  size?: "sm" | "md" | "lg";
  formatOptions?: Intl.NumberFormatOptions;
  /** Readable value, e.g. "6.2 of 10 GB". */
  valueLabel?: React.ReactNode;
}

const fill = {
  default: "bg-default-500",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};
const heights = { sm: "h-1.5", md: "h-2.5", lg: "h-4" };

/**
 * A measurement within a known range (storage used, password strength,
 * battery). Unlike Progress it is not a task in flight. role="meter".
 */
const Meter = forwardRef<HTMLDivElement, MeterProps>(
  (
    {
      value,
      minValue = 0,
      maxValue = 100,
      label,
      showValue = true,
      low,
      high,
      optimum = "high",
      color,
      size = "md",
      formatOptions = { style: "percent" },
      valueLabel,
      className,
      ...props
    },
    ref,
  ) => {
    const id = useId();
    const pct = Math.min(1, Math.max(0, (value - minValue) / (maxValue - minValue || 1)));
    const zone =
      low !== undefined && value < low
        ? "low"
        : high !== undefined && value > high
          ? "high"
          : "middle";
    const auto =
      low === undefined && high === undefined
        ? "primary"
        : zone === optimum
          ? "success"
          : optimum === "middle"
            ? "warning"
            : zone === "middle"
              ? "warning"
              : "danger";
    const text = valueLabel ?? new Intl.NumberFormat(undefined, formatOptions).format(pct);
    return (
      <div ref={ref} className={cx("sb flex w-full flex-col gap-1.5", className)} {...props}>
        {(label || showValue) && (
          <div className="flex items-baseline justify-between gap-3 text-sm">
            {label && (
              <span id={`${id}-l`} className="font-medium text-foreground">
                {label}
              </span>
            )}
            {showValue && <span className="text-default-600 tabular-nums">{text}</span>}
          </div>
        )}
        <div
          role="meter"
          aria-labelledby={label ? `${id}-l` : undefined}
          aria-label={label ? undefined : "Meter"}
          aria-valuemin={minValue}
          aria-valuemax={maxValue}
          aria-valuenow={value}
          aria-valuetext={typeof text === "string" ? text : undefined}
          className={cx("w-full overflow-hidden rounded-full bg-default-200", heights[size])}
        >
          <div
            className={cx(
              "h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none",
              fill[color ?? auto],
            )}
            style={{ width: `${pct * 100}%` }}
          />
        </div>
      </div>
    );
  },
);
Meter.displayName = "Meter";
export default Meter;
