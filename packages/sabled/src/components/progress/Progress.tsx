import "../../styles/base.css";
import "../../styles/motion.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { finite, fractionOf } from "../../utils/finite";
import { numberFormat } from "../../utils/intl";
import { t, useWords } from "../../utils/locale";

type ProgressVariant = "solid" | "outlined" | "light" | "flat";
type ProgressSize = "sm" | "md" | "lg";
type ProgressColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";
type ProgressRadius = "none" | "sm" | "md" | "lg" | "full";

/** Inner parts of Progress that `classNames` can style. */
export type ProgressSlot = "base" | "label" | "value" | "track" | "indicator" | "buffer";

interface BaseProgressProps {
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<ProgressSlot, string>>;
  styles?: Partial<Record<ProgressSlot, React.CSSProperties>>;
  value?: number;
  minValue?: number;
  maxValue?: number;
  color?: ProgressColor;
  size?: ProgressSize;
  radius?: ProgressRadius;
  variant?: ProgressVariant;
  className?: string;
  indeterminate?: boolean;
  disabled?: boolean;
  label?: string;
  showValueLabel?: boolean;
  /** How the value is written, e.g. currency. With `style: "percent"`, the share that is done. */
  formatOptions?: Intl.NumberFormatOptions;
  valueLabel?: string;
  /** Split the bar or ring into this many equal parts, e.g. 4 for a task of 4 steps. */
  steps?: number;
  /** A second, paler value behind the first, e.g. how much of a video is loaded. */
  valueBuffer?: number;
}

interface LinearProgressProps extends BaseProgressProps {
  orientation?: "horizontal" | "vertical";
  striped?: boolean;
  /** Stripes that move along the bar. */
  animated?: boolean;
  disableAnimation?: boolean;
}

interface CircularProgressProps extends BaseProgressProps {
  strokeWidth?: number;
  trackStroke?: string;
}

type ProgressProps =
  (LinearProgressProps & { type?: "linear" }) | (CircularProgressProps & { type: "circular" });

const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(props, ref) {
  useWords();
  const {
    value = 0,
    minValue: minProp = 0,
    maxValue: maxProp = 100,
    color = "primary",
    size = "md",
    radius = "full",
    variant = "solid",
    className = "",
    classNames,
    styles,
    indeterminate = false,
    disabled = false,
    label,
    showValueLabel = false,
    valueLabel: ownLabel,
    formatOptions,
    steps: stepsProp,
    valueBuffer,
    type = "linear",
  } = props;
  const isIndeterminate = indeterminate;
  const isDisabled = disabled;

  const minValue = finite(minProp);
  const maxValue = finite(maxProp, 100);
  const clampedValue = Math.min(maxValue, Math.max(minValue, finite(value, minValue)));
  const percentage = fractionOf(clampedValue, minValue, maxValue) * 100;
  const steps = Math.floor(finite(stepsProp));
  const buffer =
    valueBuffer === undefined || isIndeterminate
      ? undefined
      : fractionOf(finite(valueBuffer, minValue), minValue, maxValue) * 100;
  const formatted =
    formatOptions &&
    numberFormat(undefined, formatOptions).format(
      formatOptions.style === "percent" ? percentage / 100 : clampedValue,
    );
  const valueLabel = ownLabel ?? (showValueLabel ? formatted : undefined);
  // exposed as a WAI-ARIA progressbar; no value while indeterminate
  const a11y = {
    role: "progressbar",
    // JSX lets aria-* through without a declared prop, so honour one if given
    "aria-label": (props as { "aria-label"?: string })["aria-label"] ?? label ?? t("Progress"),
    "aria-valuemin": minValue,
    "aria-valuemax": maxValue,
    "aria-valuenow": isIndeterminate ? undefined : clampedValue,
    "aria-valuetext": isIndeterminate ? undefined : (ownLabel ?? formatted),
    "aria-busy": isIndeterminate || undefined,
    "aria-disabled": isDisabled || undefined,
  } as const;

  const getColorClasses = () => {
    const colorMap = {
      default: {
        solid: "bg-default-900",
        outlined: "bg-default-900",
        light: "bg-default-600",
        flat: "bg-default-400",
      },
      primary: {
        solid: "bg-primary",
        outlined: "bg-primary",
        light: "bg-primary",
        flat: "bg-primary",
      },
      secondary: {
        solid: "bg-secondary",
        outlined: "bg-secondary",
        light: "bg-secondary",
        flat: "bg-secondary",
      },
      success: {
        solid: "bg-success-600",
        outlined: "bg-success-600",
        light: "bg-success-600",
        flat: "bg-success-600",
      },
      warning: {
        solid: "bg-warning-500",
        outlined: "bg-warning-500",
        light: "bg-warning-500",
        flat: "bg-warning-500",
      },
      danger: {
        solid: "bg-danger-600",
        outlined: "bg-danger-600",
        light: "bg-danger-600",
        flat: "bg-danger-600",
      },
    };

    return colorMap[color][variant];
  };

  const getCircularColorClasses = () => {
    const colorMap = {
      default: {
        solid: "text-default-900",
        outlined: "text-default-900",
        light: "text-default-700",
        flat: "text-default-500",
      },
      primary: {
        solid: "text-primary-600",
        outlined: "text-primary-600",
        light: "text-primary-600",
        flat: "text-primary-600",
      },
      secondary: {
        solid: "text-secondary-600",
        outlined: "text-secondary-600",
        light: "text-secondary-600",
        flat: "text-secondary-600",
      },
      success: {
        solid: "text-success-600",
        outlined: "text-success-600",
        light: "text-success-700",
        flat: "text-success-500",
      },
      warning: {
        solid: "text-warning-500",
        outlined: "text-warning-500",
        light: "text-warning-700",
        flat: "text-warning-500",
      },
      danger: {
        solid: "text-danger-600",
        outlined: "text-danger-600",
        light: "text-danger-700",
        flat: "text-danger-500",
      },
    };

    return colorMap[color][variant];
  };

  const getTrackClasses = () => {
    const getBorderColor = () => {
      switch (color) {
        case "primary":
          return "border-primary";
        case "secondary":
          return "border-secondary";
        case "success":
          return "border-success-600";
        case "warning":
          return "border-warning-500";
        case "danger":
          return "border-danger-600";
        default:
          return "border-default-900";
      }
    };

    const getLightTrackColor = () => {
      switch (color) {
        case "primary":
          return "bg-primary/10";
        case "secondary":
          return "bg-secondary/10";
        case "success":
          return "bg-success-100";
        case "warning":
          return "bg-warning-100";
        case "danger":
          return "bg-danger-100";
        default:
          return "bg-default-100";
      }
    };

    const trackMap = {
      solid: "bg-default-200",
      outlined: `bg-default-50 border-1 ${getBorderColor()}`,
      light: getLightTrackColor(),
      flat: "bg-default-100",
    };
    return trackMap[variant];
  };

  const getRadiusClasses = () => {
    const radiusMap = {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      full: "rounded-full",
    };
    return radiusMap[radius];
  };

  const getSizeClasses = () => {
    if (type === "circular") {
      const sizeMap = {
        sm: 32,
        md: 48,
        lg: 64,
      };
      return sizeMap[size];
    } else {
      const sizeMap = {
        sm: "h-1",
        md: "h-2",
        lg: "h-3",
      };
      return sizeMap[size];
    }
  };

  if (type === "circular") {
    const { strokeWidth = 4, trackStroke } = props as CircularProgressProps;
    const sizePx = getSizeClasses() as number;
    const radius = (sizePx - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const dashoffset = (percent: number) => circumference - (percent / 100) * circumference;
    // the gaps are centred on the borders between parts, so a finished part ends in one.
    // The ring is turned a quarter back: its start is at three o'clock.
    const gap = (3 / radius) * (180 / Math.PI);
    const mask =
      steps > 1
        ? `repeating-conic-gradient(from 90deg, transparent 0 ${gap / 2}deg, #000 0 ${360 / steps - gap / 2}deg, transparent 0 ${360 / steps}deg)`
        : undefined;

    return (
      <div
        ref={ref}
        {...a11y}
        className={merge(
          `sb inline-flex items-center justify-center  ${isDisabled ? "opacity-50" : ""}`,
          className,
          classNames?.base,
        )}
        style={styles?.base}
      >
        <div className="relative">
          <svg
            width={sizePx}
            height={sizePx}
            className="transform -rotate-90"
            style={{ maskImage: mask, WebkitMaskImage: mask }}
          >
            {/* Background track */}
            <circle
              cx={sizePx / 2}
              cy={sizePx / 2}
              r={radius}
              stroke={trackStroke || "currentColor"}
              strokeWidth={strokeWidth}
              fill="none"
              className={merge(
                variant === "outlined" ? "text-default-300" : "text-default-200",
                classNames?.track,
              )}
              opacity={variant === "light" ? "0.3" : "1"}
              style={styles?.track}
            />
            {buffer !== undefined && (
              <circle
                cx={sizePx / 2}
                cy={sizePx / 2}
                r={radius}
                stroke="currentColor"
                strokeWidth={strokeWidth}
                fill="none"
                className={merge(
                  cx(getCircularColorClasses(), "opacity-30 transition-[stroke-dashoffset]"),
                  classNames?.buffer,
                )}
                style={{
                  strokeDasharray: circumference,
                  strokeDashoffset: dashoffset(buffer),
                  ...styles?.buffer,
                }}
              />
            )}

            {/* Progress circle */}
            <circle
              cx={sizePx / 2}
              cy={sizePx / 2}
              r={radius}
              stroke="currentColor"
              strokeWidth={strokeWidth}
              fill="none"
              strokeLinecap={mask ? "butt" : "round"}
              className={merge(
                cx(
                  getCircularColorClasses(),
                  isIndeterminate &&
                    "origin-center animate-spin motion-reduce:animate-[spin_3s_linear_infinite]",
                ),
                classNames?.indicator,
              )}
              style={{
                strokeDasharray: isIndeterminate
                  ? `${circumference * 0.25} ${circumference * 0.75}`
                  : circumference,
                strokeDashoffset: isIndeterminate ? 0 : dashoffset(percentage),
                transition: isIndeterminate ? "none" : "stroke-dashoffset 0.5s ease-in-out",
                ...styles?.indicator,
              }}
            />
          </svg>

          {/* Center content */}
          {(label || showValueLabel || valueLabel) && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                {(showValueLabel || valueLabel) && (
                  <span
                    className={merge("text-xs font-medium text-default-700", classNames?.value)}
                    style={styles?.value}
                  >
                    {valueLabel || `${Math.round(percentage)}%`}
                  </span>
                )}
                {label && (
                  <div
                    className={merge("text-xs text-default-500 mt-1", classNames?.label)}
                    style={styles?.label}
                  >
                    {label}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Linear Progress
  const {
    orientation = "horizontal",
    striped = false,
    animated = false,
    disableAnimation = false,
  } = props as LinearProgressProps;
  const isStriped = striped || animated;
  const heightClasses = getSizeClasses() as string;
  const isVertical = orientation === "vertical";
  const length = isVertical ? "height" : "width";
  // cut the gaps out of the whole bar. The value stays a share of the full length,
  // and a finished part always ends inside a gap.
  const part = `calc((100% - ${(steps - 1) * 4}px) / ${steps})`;
  const mask =
    steps > 1
      ? `repeating-linear-gradient(${isVertical ? "to bottom" : "to right"}, #000 0 ${part}, transparent 0 calc(${part} + 4px))`
      : undefined;

  return (
    <div
      ref={ref}
      {...a11y}
      className={merge(
        `sb ${isVertical ? "h-full w-fit" : "w-full"}  ${isDisabled ? "opacity-50" : ""}`,
        className,
        classNames?.base,
      )}
      style={styles?.base}
    >
      {(label || showValueLabel || valueLabel) && (
        <div
          className={`flex ${
            isVertical ? "flex-col items-center" : "justify-between items-center"
          } mb-2`}
        >
          {/* empty span keeps the value right-aligned when there is no label */}
          <span
            className={merge("min-w-0 text-sm font-medium text-default-700", classNames?.label)}
            style={styles?.label}
          >
            {label}
          </span>
          {(showValueLabel || valueLabel) && (
            <span
              className={merge("text-sm text-default-500", classNames?.value)}
              style={styles?.value}
            >
              {valueLabel || `${Math.round(percentage)}%`}
            </span>
          )}
        </div>
      )}

      <div
        className={merge(
          `${
            isVertical
              ? `w-2 h-full ${getRadiusClasses()}`
              : `w-full ${heightClasses} ${getRadiusClasses()}`
          }
        ${getTrackClasses()}
        overflow-hidden relative
        ${variant === "flat" ? "bg-opacity-20" : ""}`,
          classNames?.track,
        )}
        style={{ maskImage: mask, WebkitMaskImage: mask, ...styles?.track }}
      >
        {buffer !== undefined && (
          <div
            className={merge(
              cx(
                "absolute start-0 top-0 opacity-30",
                isVertical ? "w-full" : "h-full",
                getColorClasses(),
                variant !== "outlined" && getRadiusClasses(),
                !disableAnimation && "transition-[width,height] duration-700",
              ),
              classNames?.buffer,
            )}
            style={{ [length]: `${buffer}%`, ...styles?.buffer }}
          />
        )}
        <div
          className={merge(
            `${getColorClasses()}
            ${
              isVertical
                ? `w-full ${variant !== "outlined" && getRadiusClasses()}`
                : `${heightClasses} ${variant !== "outlined" && getRadiusClasses()}`
            }
            ${!disableAnimation ? "transition-[width,height,background-color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]" : ""}
            ${!disableAnimation && !isIndeterminate && !isStriped && percentage > 0 && percentage < 100 ? "sb-sheen" : ""}
            ${isIndeterminate ? `sb-progress-run ${isVertical ? "sb-progress-run-y" : ""}` : ""}
            ${animated ? "sb-progress-stripes" : ""}
            relative overflow-hidden
            ${variant === "solid" ? "shadow-sm" : ""}
            ${variant === "flat" ? "opacity-70" : ""}
            ${variant === "light" ? "opacity-85" : ""}`,
            classNames?.indicator,
          )}
          style={{
            [length]: isIndeterminate ? undefined : `${percentage}%`,
            ...(isStriped && {
              // one tile holds two stripes, 10px wide each, so they can move without a seam
              backgroundImage:
                "linear-gradient(45deg, rgb(255 255 255 / 10%) 25%, transparent 0 50%, rgb(255 255 255 / 10%) 0 75%, transparent 0)",
              backgroundSize: "28.28px 28.28px",
            }),
            ...styles?.indicator,
          }}
        >
          {!isIndeterminate && !disableAnimation && (
            <div
              className={`absolute inset-0 ${
                variant === "solid"
                  ? "bg-gradient-to-r from-transparent via-content1/20 to-transparent opacity-60"
                  : variant === "outlined"
                    ? "bg-gradient-to-r from-transparent via-content1/30 to-transparent"
                    : variant === "flat"
                      ? "bg-gradient-to-r from-transparent via-content1/15 to-transparent"
                      : ""
              }`}
            />
          )}
        </div>
      </div>
    </div>
  );
});

Progress.displayName = "Progress";

export default Progress;
