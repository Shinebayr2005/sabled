import "../../styles/base.css";
import "../../styles/motion.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useRef, useState } from "react";
import { numberFormat } from "../../utils/intl";
import { cx, merge } from "../../utils/cx";
import { finite, stepOf } from "../../utils/finite";
import { useControllable } from "../../hooks/useControllable";
import { FormValue } from "../../utils/FormValue";
import type { SbColor, SbSize } from "../../utils/props";
import { t, useWords } from "../../utils/locale";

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
  /** `"vertical"` stands up, with the smallest value at the bottom. It is 14rem high; change that with `className` ("h-80"). */
  orientation?: "horizontal" | "vertical";
  /** Turn the track around: the smallest value at the end (vertical: at the top). */
  reverse?: boolean;
  /** Fill from this value instead of from `min`, e.g. 0 between -50 and 50. For a single value. */
  startPoint?: number;
  /** What is filled: up to the value, everything else ("inverted"), or nothing (`false`). */
  track?: "normal" | "inverted" | false;
  /** Only the values in `marks` can be picked. */
  restrictToMarks?: boolean;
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
const trackWidth: Record<SliderSize, string> = { sm: "w-1", md: "w-1.5", lg: "w-2" };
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

/** Digits after the point: 2 for 0.25, 7 for 1e-7. */
const decimals = (n: number) => {
  const [digits, power = "0"] = String(n).split("e");
  return Math.min(20, Math.max(0, (digits.split(".")[1] ?? "").length - Number(power)));
};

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
    orientation = "horizontal",
    reverse = false,
    startPoint,
    track = "normal",
    restrictToMarks = false,
    color = "primary",
    size = "md",
    disabled: isDisabled = false,
    thumbLabels = [t("Minimum"), t("Maximum")],
    "aria-label": ariaLabel,
    name,
    className,
    classNames,
    styles,
  },
  ref,
) {
  useWords();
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
  const isVertical = orientation === "vertical";
  const stops = restrictToMarks
    ? (marks ?? [])
        .map((m) => m.value)
        .filter((v) => v >= min && v <= max)
        .sort((a, b) => a - b)
    : [];
  const digits = Math.max(...[step, min, max, ...stops].map(decimals));
  const fmt = numberFormat(undefined, { maximumFractionDigits: digits, ...formatOptions });

  const snap = (v: number) => {
    if (stops.length)
      return stops.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a), stops[0]);
    const snapped = Math.round((v - min) / step) * step + min;
    return Number(Math.min(max, Math.max(min, snapped)).toFixed(digits));
  };
  const make = (i: number, v: number): SliderValue => {
    if (!range) return v;
    const [a, b] = values;
    // thumbs can meet but not cross
    return i === 0 ? [Math.min(v, b), b] : [a, Math.max(v, a)];
  };
  const same = (a: SliderValue, b: SliderValue) => String(a) === String(b);
  // `from` is the value before this change: while dragging, the last one reported
  const set = (i: number, v: number, from: SliderValue = raw) => {
    const next = make(i, snap(v));
    if (!same(next, from)) setCurrent(next);
    return next;
  };

  const isRtl = () => !!trackRef.current && getComputedStyle(trackRef.current).direction === "rtl";

  const valueAt = (e: { clientX: number; clientY: number }) => {
    const r = trackRef.current!.getBoundingClientRect();
    const [size, from] = isVertical
      ? [r.height, reverse ? e.clientY - r.top : r.bottom - e.clientY]
      : // right-to-left: the track starts at the right edge
        [r.width, isRtl() !== reverse ? r.right - e.clientX : e.clientX - r.left];
    return min + Math.min(1, Math.max(0, from / size)) * span;
  };

  // a drag listens on the window: let go if the slider goes away halfway
  const stopDrag = useRef<() => void>(undefined);
  useEffect(() => () => stopDrag.current?.(), []);

  // press anywhere on the track: the nearest thumb jumps there and follows the pointer
  const onPointerDown = (e: React.PointerEvent) => {
    if (isDisabled || e.button !== 0 || drag !== null) return;
    e.preventDefault();
    const { pointerId } = e;
    const v = valueAt(e);
    let index = range ? (Math.abs(v - values[0]) <= Math.abs(v - values[1]) ? 0 : 1) : 0;
    const hold = () => {
      setActive(index);
      setDrag(index);
      thumbRefs.current[index]?.focus({ preventScroll: true });
    };
    // two thumbs at the same spot: move the one in the drag direction
    const met = range && values[0] === values[1];
    if (met && v > values[0]) index = 1;
    let last = set(index, v);
    hold();
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return; // another finger
      const nv = valueAt(ev);
      const side = nv < values[0] ? 0 : 1;
      if (met && side !== index) {
        index = side;
        hold();
      }
      last = set(index, nv, last);
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      stopDrag.current = undefined;
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      stop();
      setActive(null);
      setDrag(null);
      onChangeEnd?.(last);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    stopDrag.current = stop;
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const big = Math.max(step, (max - min) / 10);
    const v = values[i];
    // the thumb goes where the arrow points; along the other axis, up and right raise the value
    const flipX = isRtl() !== (reverse && !isVertical);
    const flipY = reverse && isVertical;
    const ways: Record<string, number> = {
      ArrowRight: flipX ? -step : step,
      ArrowLeft: flipX ? step : -step,
      ArrowUp: flipY ? -step : step,
      ArrowDown: flipY ? step : -step,
      PageUp: big,
      PageDown: -big,
      Home: -Infinity,
      End: Infinity,
    };
    const by = ways[e.key];
    if (!by) return;
    e.preventDefault();
    let target = Math.min(max, Math.max(min, v + by));
    if (stops.length && Number.isFinite(by))
      target = (by > 0 ? stops.find((x) => x > v) : stops.filter((x) => x < v).pop()) ?? v;
    const next = set(i, target); // not inside onChangeEnd?.(…): that skips it when unset
    onChangeEnd?.(next);
  };

  const stepDots = showSteps
    ? Array.from({ length: Math.floor(span / step) + 1 }, (_, k) => min + k * step)
    : [];
  const valueText = values.map((v) => fmt.format(v)).join(" – ");
  const from = range ? values[0] : Math.min(max, Math.max(min, finite(startPoint, min)));
  const to = values[range ? 1 : 0];
  const lo = pct(Math.min(from, to));
  const hi = pct(Math.max(from, to));
  const filled =
    track === false
      ? []
      : track === "inverted"
        ? [
            [0, lo],
            [hi, 100],
          ].filter(([a, b]) => b > a)
        : [[lo, hi]];

  // from the edge where the smallest value is, and centred on that point
  const side = isVertical
    ? reverse
      ? "top"
      : "bottom"
    : reverse
      ? "insetInlineEnd"
      : "insetInlineStart";
  const at = (percent: number) => ({ [side]: `${percent}%` });
  const center = isVertical
    ? reverse
      ? "-translate-y-1/2"
      : "translate-y-1/2"
    : reverse
      ? "translate-x-1/2 rtl:-translate-x-1/2"
      : "-translate-x-1/2 rtl:translate-x-1/2";
  const onLine = cx(
    "absolute",
    center,
    isVertical ? "left-1/2 -translate-x-1/2" : "top-1/2 -translate-y-1/2",
  );

  // the thumbs are the keyboard controls; pressing the track is a pointer shortcut
  const rail = (
    <div
      className={cx(
        "sb-touch relative flex touch-none select-none",
        isVertical ? "justify-center px-2" : "items-center py-2",
        isDisabled ? "cursor-not-allowed" : "cursor-pointer",
      )}
      onPointerDown={onPointerDown}
    >
      <div
        ref={trackRef}
        className={merge(
          cx(
            "relative rounded-full",
            isVertical ? cx("h-full", trackWidth[size]) : cx("w-full", trackSize[size]),
            "bg-default-200",
          ),
          classNames?.track,
        )}
        style={styles?.track}
      >
        {filled.map(([a, b]) => (
          <div
            key={a === 0 ? "start" : "end"}
            className={merge(
              cx("absolute rounded-full", isVertical ? "inset-x-0" : "inset-y-0", fill[color]),
              classNames?.filler,
            )}
            style={{
              ...at(a),
              [isVertical ? "height" : "width"]: `${b - a}%`,
              ...styles?.filler,
            }}
          />
        ))}
        {stepDots.map((v) => (
          <span
            key={v}
            aria-hidden
            className={cx(
              onLine,
              "size-1 rounded-full",
              filled.some(([a, b]) => pct(v) >= a && pct(v) <= b)
                ? "bg-content1/70"
                : "bg-default-400",
            )}
            style={at(pct(v))}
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
              aria-orientation={orientation}
              aria-disabled={isDisabled || undefined}
              aria-label={range ? thumbLabels[i] : label ? undefined : ariaLabel}
              aria-labelledby={!range && label ? labelId : undefined}
              onKeyDown={(e) => !isDisabled && onKeyDown(e, i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className={merge(
                cx(
                  onLine,
                  "group rounded-full border-2 bg-content1 shadow-sm transition-[box-shadow] duration-150",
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
                ...at(pct(v)),
                zIndex: active === i ? 2 : 1,
                ...styles?.thumb,
              }}
            >
              {show && (
                <span
                  aria-hidden
                  className={cx(
                    "sb-pop-in pointer-events-none absolute whitespace-nowrap rounded-md bg-foreground px-2 py-0.5 text-tiny font-medium text-background shadow-md",
                    isVertical
                      ? "right-[calc(100%+0.5rem)] top-1/2 origin-right -translate-y-1/2"
                      : "bottom-full left-1/2 mb-2 origin-bottom -translate-x-1/2",
                  )}
                >
                  {fmt.format(v)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
  const scale = marks && marks.length > 0 && (
    <div
      className={cx("text-tiny text-default-500", isVertical ? "grid" : "relative -mt-1 h-5")}
      aria-hidden
    >
      {marks.map((m) => (
        <span
          key={m.value}
          className={merge(
            cx(
              "whitespace-nowrap",
              center,
              // all in one cell, so the column is as wide as the longest label
              isVertical
                ? cx("relative [grid-area:1/1]", reverse ? "self-start" : "self-end")
                : "absolute",
            ),
            classNames?.mark,
          )}
          style={{ ...at(pct(m.value)), ...styles?.mark }}
        >
          {m.label ?? fmt.format(m.value)}
        </span>
      ))}
    </div>
  );

  return (
    <div
      ref={ref}
      className={merge(
        cx(
          "sb flex flex-col gap-2",
          isVertical ? "h-56 w-fit items-center" : "w-full",
          isDisabled && "opacity-50",
        ),
        className,
        classNames?.base,
      )}
      style={styles?.base}
    >
      {(label || showValue) && (
        <div
          className={merge(
            cx("flex items-center text-small", isVertical ? "flex-col" : "justify-between gap-3"),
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
              className={merge(
                cx("tabular-nums text-default-500", !isVertical && "ms-auto"),
                classNames?.value,
              )}
              style={styles?.value}
            >
              {valueText}
            </output>
          )}
        </div>
      )}
      {isVertical ? (
        <div className="flex min-h-0 flex-1 gap-1">
          {rail}
          {scale}
        </div>
      ) : (
        <>
          {rail}
          {scale}
        </>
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
