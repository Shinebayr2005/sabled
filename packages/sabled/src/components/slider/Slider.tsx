import "../../styles/base.css";
import "../../styles/motion.css";
import "./styles.css";
import React, { forwardRef, useId, useRef, useState } from "react";
import { numberFormat } from "../../utils/intl";
import { cx, merge } from "../../utils/cx";
import { finite, stepOf } from "../../utils/finite";
import { useControllable } from "../../hooks/useControllable";
import { FormValue } from "../../utils/FormValue";
import type { SbColor, SbSize } from "../../utils/props";

export type SliderValue = number | [number, number];
export type SliderColor = SbColor;
export type SliderSize = SbSize;

export interface SliderMark {
  value: number;
  label?: React.ReactNode;
}

/** Inner parts of Slider that `classNames` can style. */
export type SliderSlot =
  "base" | "labelWrapper" | "label" | "value" | "track" | "filler" | "thumb" | "mark";

export interface SliderProps {
  /** Controlled value: a number, or `[start, end]` for a range. */
  value?: SliderValue;
  /** Initial value when uncontrolled; pass a pair for a range. */
  defaultValue?: SliderValue;
  /** Called while dragging or stepping. */
  onChange?: (value: SliderValue) => void;
  /** Same as `onChange`; matches the other form components. */
  onValueChange?: (value: SliderValue) => void;
  /** Called once the change is finished (pointer up, key press). */
  onChangeEnd?: (value: SliderValue) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: React.ReactNode;
  /** Show the current value next to the label. */
  showValue?: boolean;
  /** How values are written (label, tooltip, screen readers), e.g. currency. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Points on the track, optionally labelled. */
  marks?: SliderMark[];
  /** Draw a dot for every step. */
  showSteps?: boolean;
  /** Show the value above the thumb while it's dragged or focused. */
  showTooltip?: boolean;
  color?: SliderColor;
  size?: SliderSize;
  disabled?: boolean;
  /** Accessible names of the thumbs for a range (defaults to "Minimum" and "Maximum"). */
  thumbLabels?: [string, string];
  /** Accessible name when there is no visible `label`. */
  "aria-label"?: string;
  /** Submit with forms: one hidden input per thumb. */
  name?: string;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<SliderSlot, string>>;
  styles?: Partial<Record<SliderSlot, React.CSSProperties>>;
}

const trackSize: Record<SliderSize, string> = { sm: "h-1", md: "h-1.5", lg: "h-2" };
const thumbSize: Record<SliderSize, string> = { sm: "size-4", md: "size-5", lg: "size-6" };
const fill: Record<SliderColor, string> = {
  default: "bg-default-600",
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};
const ring: Record<SliderColor, string> = {
  default: "border-default-600",
  primary: "border-primary",
  secondary: "border-secondary",
  success: "border-success",
  warning: "border-warning",
  danger: "border-danger",
};

const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

/** Pick a number, or a range, by dragging along a track. */
const Slider = forwardRef<HTMLDivElement, SliderProps>(function Slider(
  {
    value,
    defaultValue,
    onChange,
    onValueChange,
    onChangeEnd,
    min: minProp = 0,
    max: maxProp = 100,
    step: stepProp = 1,
    label,
    showValue = true,
    formatOptions,
    marks,
    showSteps = false,
    showTooltip = false,
    color = "primary",
    size = "md",
    disabled: isDisabled = false,
    thumbLabels = ["Minimum", "Maximum"],
    "aria-label": ariaLabel,
    name,
    className,
    classNames,
    styles,
  },
  ref,
) {
  const min = finite(minProp);
  const max = finite(maxProp, 100);
  const step = stepOf(stepProp);
  const [raw, setCurrent] = useControllable<SliderValue>(value, defaultValue ?? min, (next) => {
    onChange?.(next);
    if (onChange !== onValueChange) onValueChange?.(next);
  });
  const range = Array.isArray(raw);
  const values = (range ? raw : [raw]).map((v, i) => finite(v, i ? max : min));
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState<number | null>(null);
  // the thumb under the pointer grows while it is dragged
  const [drag, setDrag] = useState<number | null>(null);
  const labelId = useId();
  const outputId = useId();
  const span = max - min || 1;
  const pct = (v: number) => ((v - min) / span) * 100;
  const fmt = numberFormat(undefined, {
    maximumFractionDigits: decimals(step),
    ...formatOptions,
  });

  const snap = (v: number) => {
    const snapped = Math.round((v - min) / step) * step + min;
    return Number(Math.min(max, Math.max(min, snapped)).toFixed(decimals(step)));
  };
  const make = (i: number, v: number): SliderValue => {
    if (!range) return v;
    const [a, b] = values;
    // thumbs can meet but not cross
    return i === 0 ? [Math.min(v, b), b] : [a, Math.max(v, a)];
  };
  const set = (i: number, v: number) => {
    const next = make(i, snap(v));
    const same = Array.isArray(next)
      ? next[0] === values[0] && next[1] === values[1]
      : next === values[0];
    if (!same) setCurrent(next);
    return next;
  };

  // right-to-left: the track starts at the right edge
  const isRtl = () => !!trackRef.current && getComputedStyle(trackRef.current).direction === "rtl";

  const valueAt = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    const from = isRtl() ? r.right - clientX : clientX - r.left;
    return min + Math.min(1, Math.max(0, from / r.width)) * span;
  };

  // press anywhere on the track: the nearest thumb jumps there and follows the pointer
  const onPointerDown = (e: React.PointerEvent) => {
    if (isDisabled || e.button !== 0) return;
    e.preventDefault();
    const v = valueAt(e.clientX);
    const i = range ? (Math.abs(v - values[0]) <= Math.abs(v - values[1]) ? 0 : 1) : 0;
    // two thumbs at the same spot: move the one in the drag direction
    let index = i;
    let last = set(index, v);
    setActive(index);
    setDrag(index);
    thumbRefs.current[index]?.focus({ preventScroll: true });
    const move = (ev: PointerEvent) => {
      const nv = valueAt(ev.clientX);
      if (range && values[0] === values[1]) index = nv < values[0] ? 0 : 1;
      setDrag(index);
      last = set(index, nv);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setActive(null);
      setDrag(null);
      onChangeEnd?.(last);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const big = Math.max(step, (max - min) / 10);
    const v = values[i];
    // in right-to-left the value grows leftward, like a native range input
    const [up, down] = isRtl() ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
    const target =
      e.key === up || e.key === "ArrowUp"
        ? v + step
        : e.key === down || e.key === "ArrowDown"
          ? v - step
          : e.key === "PageUp"
            ? v + big
            : e.key === "PageDown"
              ? v - big
              : e.key === "Home"
                ? min
                : e.key === "End"
                  ? max
                  : undefined;
    if (target === undefined) return;
    e.preventDefault();
    const next = set(i, target); // not inside onChangeEnd?.(…): that skips it when unset
    onChangeEnd?.(next);
  };

  const stepDots = showSteps
    ? Array.from({ length: Math.floor(span / step) + 1 }, (_, k) => min + k * step)
    : [];
  const valueText = values.map((v) => fmt.format(v)).join(" – ");
  const lo = range ? pct(values[0]) : 0;
  const hi = pct(values[range ? 1 : 0]);

  return (
    <div
      ref={ref}
      className={merge(
        cx("sb flex w-full flex-col gap-2", isDisabled && "opacity-50"),
        className,
        classNames?.base,
      )}
      style={styles?.base}
    >
      {(label || showValue) && (
        <div
          className={merge(
            "flex items-center justify-between gap-3 text-small",
            classNames?.labelWrapper,
          )}
          style={styles?.labelWrapper}
        >
          {label && (
            <span
              id={labelId}
              className={merge("min-w-0 font-medium text-default-700", classNames?.label)}
              style={styles?.label}
            >
              {label}
            </span>
          )}
          {showValue && (
            <output
              id={outputId}
              aria-live="off"
              className={merge("ms-auto tabular-nums text-default-500", classNames?.value)}
              style={styles?.value}
            >
              {valueText}
            </output>
          )}
        </div>
      )}
      {/* the thumbs are the keyboard controls; pressing the track is a pointer shortcut */}
      <div
        className={cx(
          "relative flex touch-none select-none items-center py-2",
          isDisabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
        onPointerDown={onPointerDown}
      >
        <div
          ref={trackRef}
          className={merge(
            cx("relative w-full rounded-full bg-default-200", trackSize[size]),
            classNames?.track,
          )}
          style={styles?.track}
        >
          <div
            className={merge(
              cx("absolute inset-y-0 rounded-full", fill[color]),
              classNames?.filler,
            )}
            style={{ insetInlineStart: `${lo}%`, width: `${hi - lo}%`, ...styles?.filler }}
          />
          {stepDots.map((v) => (
            <span
              key={v}
              aria-hidden
              className={cx(
                "absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full",
                v >= (range ? values[0] : min) && v <= values[range ? 1 : 0]
                  ? "bg-content1/70"
                  : "bg-default-400",
              )}
              style={{ insetInlineStart: `${pct(v)}%` }}
            />
          ))}
          {values.map((v, i) => {
            const show = showTooltip && active === i;
            return (
              <div
                key={i}
                ref={(el) => {
                  thumbRefs.current[i] = el;
                }}
                role="slider"
                tabIndex={isDisabled ? -1 : 0}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={v}
                aria-valuetext={fmt.format(v)}
                aria-orientation="horizontal"
                aria-disabled={isDisabled || undefined}
                aria-label={range ? thumbLabels[i] : label ? undefined : ariaLabel}
                aria-labelledby={!range && label ? labelId : undefined}
                onKeyDown={(e) => !isDisabled && onKeyDown(e, i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className={merge(
                  cx(
                    "group absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2 rounded-full border-2 bg-content1 shadow-sm transition-[box-shadow] duration-150",
                    !isDisabled && "sb-grow",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    thumbSize[size],
                    ring[color],
                    active === i && "ring-4 ring-focus/20",
                  ),
                  classNames?.thumb,
                )}
                data-dragging={drag === i || undefined}
                style={{
                  insetInlineStart: `${pct(v)}%`,
                  zIndex: active === i ? 2 : 1,
                  ...styles?.thumb,
                }}
              >
                {show && (
                  <span
                    aria-hidden
                    className="sb-pop-in pointer-events-none absolute bottom-full left-1/2 mb-2 origin-bottom -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-0.5 text-tiny font-medium text-background shadow-md"
                  >
                    {fmt.format(v)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {marks && marks.length > 0 && (
        <div className="relative -mt-1 h-5 text-tiny text-default-500" aria-hidden>
          {marks.map((m) => (
            <span
              key={m.value}
              className={merge(
                "absolute -translate-x-1/2 rtl:translate-x-1/2 whitespace-nowrap",
                classNames?.mark,
              )}
              style={{ insetInlineStart: `${pct(m.value)}%`, ...styles?.mark }}
            >
              {m.label ?? fmt.format(m.value)}
            </span>
          ))}
        </div>
      )}
      <FormValue
        name={name}
        value={range ? values.map(String) : String(values[0])}
        onReset={() => setCurrent(defaultValue ?? min)}
      />
    </div>
  );
});

Slider.displayName = "Slider";

export default Slider;
