import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useRef } from "react";
import { cx, merge } from "../../utils/cx";
import { finite, stepOf } from "../../utils/finite";
import { useControllable } from "../../hooks/useControllable";
import { FormValue } from "../../utils/FormValue";
import { t, useWords } from "../../utils/locale";

export interface AngleSliderProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue"
> {
  classNames?: Partial<
    Record<"base" | "dial" | "tick" | "hand" | "thumb" | "value" | "label", string>
  >;
  styles?: Partial<
    Record<"base" | "dial" | "tick" | "hand" | "thumb" | "value" | "label", React.CSSProperties>
  >;

  /** Angle in degrees, 0-359 (0 points up, clockwise). */
  value?: number;
  defaultValue?: number;
  onValueChange?: (deg: number) => void;
  /** Called when a drag or key press ends. */
  onValueCommit?: (deg: number) => void;
  /** Snap step in degrees. Default 1. */
  step?: number;
  /** Diameter in px. Default 80. */
  size?: number;
  color?: "default" | "primary" | "secondary" | "success" | "warning" | "danger";
  /** Show the value in the middle. Default true. */
  showValue?: boolean;
  /** Tick marks every N degrees (e.g. 45). */
  marks?: number;
  disabled?: boolean;
  name?: string;
  "aria-label"?: string;
}

const thumbColor = {
  default: "bg-default-600",
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

/** A dial for picking a direction or rotation (gradients, shadows, compass headings). */
const AngleSlider = forwardRef<HTMLDivElement, AngleSliderProps>(
  (
    {
      classNames,
      styles,
      value,
      defaultValue = 0,
      onValueChange,
      onValueCommit,
      step: stepProp = 1,
      size = 80,
      color = "primary",
      showValue = true,
      marks,
      disabled = false,
      name,
      "aria-label": ariaLabel = t("Angle"),
      className,
      style,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [raw, setDeg] = useControllable(value, defaultValue, onValueChange);
    const deg = finite(raw);
    const step = stepOf(stepProp);
    const dial = useRef<HTMLDivElement>(null);
    const norm = (d: number) => (((Math.round(d / step) * step) % 360) + 360) % 360;
    const set = (d: number) => {
      const n = norm(d);
      if (n !== deg) setDeg(n);
      return n;
    };
    const fromPointer = (e: React.PointerEvent) => {
      const r = dial.current!.getBoundingClientRect();
      const a =
        (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) *
          180) /
        Math.PI;
      return set(a);
    };
    return (
      <div
        ref={ref}
        className={merge(
          cx("sb inline-flex select-none", disabled && "pointer-events-none opacity-50"),
          className,
          classNames?.base,
        )}
        style={{ ...style, ...styles?.base }}
        {...props}
      >
        <div
          ref={dial}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={ariaLabel}
          aria-valuemin={0}
          aria-valuemax={359}
          aria-valuenow={deg}
          aria-valuetext={`${deg} degrees`}
          aria-disabled={disabled || undefined}
          onPointerDown={(e) => {
            if (e.button !== 0 || disabled) return;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            e.currentTarget.focus();
            fromPointer(e);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) fromPointer(e);
          }}
          onPointerUp={(e) => {
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) onValueCommit?.(deg);
          }}
          onKeyDown={(e) => {
            const big = Math.max(step, 15);
            const d =
              e.key === "ArrowRight" || e.key === "ArrowUp"
                ? deg + (e.shiftKey ? big : step)
                : e.key === "ArrowLeft" || e.key === "ArrowDown"
                  ? deg - (e.shiftKey ? big : step)
                  : e.key === "PageUp"
                    ? deg + big
                    : e.key === "PageDown"
                      ? deg - big
                      : e.key === "Home"
                        ? 0
                        : e.key === "End"
                          ? 359
                          : null;
            if (d === null) return;
            e.preventDefault();
            const next = set(d);
            onValueCommit?.(next);
          }}
          className={merge(
            "relative cursor-pointer touch-none rounded-full border select-none border-default-200 bg-default-100 outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            classNames?.dial,
          )}
          style={{ width: size, height: size, ...styles?.dial }}
        >
          {marks &&
            Array.from({ length: Math.floor(360 / marks) }, (_, i) => (
              <span
                key={i}
                aria-hidden
                className={merge("absolute inset-0", classNames?.tick)}
                style={{ transform: `rotate(${i * marks}deg)`, ...styles?.tick }}
              >
                <span
                  className={merge(
                    "absolute top-1 left-1/2 h-1.5 w-px -translate-x-1/2 bg-default-400",
                    classNames?.tick,
                  )}
                  style={styles?.tick}
                />
              </span>
            ))}
          <span
            aria-hidden
            className={merge("absolute inset-0", classNames?.hand)}
            style={{ transform: `rotate(${deg}deg)`, ...styles?.hand }}
          >
            <span
              className={merge(
                "absolute top-[12%] bottom-1/2 left-1/2 w-0.5 -translate-x-1/2 rounded-full bg-default-300",
                classNames?.thumb,
              )}
              style={styles?.thumb}
            />
            <span
              className={merge(
                cx(
                  "absolute top-[12%] left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full shadow ring-2 ring-content1",
                  thumbColor[color],
                ),
                classNames?.value,
              )}
              style={styles?.value}
            />
          </span>
          {showValue && (
            <span
              aria-hidden
              className={merge(
                "absolute inset-0 flex items-center justify-center text-xs font-medium text-foreground tabular-nums",
                classNames?.label,
              )}
              style={styles?.label}
            >
              {deg}°
            </span>
          )}
        </div>
        <FormValue name={name} value={String(deg)} onReset={() => setDeg(defaultValue)} />
      </div>
    );
  },
);
AngleSlider.displayName = "AngleSlider";
export default AngleSlider;
