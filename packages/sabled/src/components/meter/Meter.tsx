import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId } from "react";
import { numberFormat } from "../../utils/intl";
import { cx, merge } from "../../utils/cx";
import { finite, fractionOf } from "../../utils/finite";
import { t, useWords } from "../../utils/locale";

export interface MeterProps extends React.HTMLAttributes<HTMLDivElement> {
  classNames?: Partial<Record<"base" | "header" | "label" | "value" | "track" | "fill", string>>;
  styles?: Partial<
    Record<"base" | "header" | "label" | "value" | "track" | "fill", React.CSSProperties>
  >;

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
      classNames,
      styles,
      value: valueProp,
      minValue: minProp = 0,
      maxValue: maxProp = 100,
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
    useWords();
    const id = useId();
    const minValue = finite(minProp);
    const maxValue = finite(maxProp, 100);
    const value = finite(valueProp, minValue);
    const pct = fractionOf(value, minValue, maxValue);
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
    const text = valueLabel ?? numberFormat(undefined, formatOptions).format(pct);
    return (
      <div
        ref={ref}
        className={merge("sb flex w-full flex-col gap-1.5", className, classNames?.base)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {(label || showValue) && (
          <div
            className={merge(
              "flex items-baseline justify-between gap-3 text-sm",
              classNames?.header,
            )}
            style={styles?.header}
          >
            {label && (
              <span
                id={`${id}-l`}
                className={merge("min-w-0 font-medium text-foreground", classNames?.label)}
                style={styles?.label}
              >
                {label}
              </span>
            )}
            {showValue && (
              <span
                className={merge("text-default-600 tabular-nums", classNames?.value)}
                style={styles?.value}
              >
                {text}
              </span>
            )}
          </div>
        )}
        <div
          role="meter"
          aria-labelledby={label ? `${id}-l` : undefined}
          aria-label={label ? undefined : t("Meter")}
          aria-valuemin={minValue}
          aria-valuemax={maxValue}
          aria-valuenow={value}
          aria-valuetext={typeof text === "string" ? text : undefined}
          className={merge(
            cx("w-full overflow-hidden rounded-full bg-default-200", heights[size]),
            classNames?.track,
          )}
          style={styles?.track}
        >
          <div
            className={merge(
              cx(
                "h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none",
                fill[color ?? auto],
              ),
              classNames?.fill,
            )}
            style={{ width: `${pct * 100}%`, ...styles?.fill }}
          />
        </div>
      </div>
    );
  },
);
Meter.displayName = "Meter";
export default Meter;
