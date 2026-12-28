import "../../styles/base.css";
import "../field-base/styles.css";
import "../picker-base/styles.css";
import "./styles.css";
import React, { forwardRef, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { clamp, fromHex, toHex, type HSVA } from "./color";
import { t, useWords } from "../../utils/locale";

export interface ColorPickerProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue"
> {
  classNames?: Partial<
    Record<
      | "base"
      | "plane"
      | "thumb"
      | "controls"
      | "eyedropper"
      | "sliders"
      | "hue"
      | "alpha"
      | "preview"
      | "swatch"
      | "field"
      | "label"
      | "input"
      | "swatches"
      | "option",
      string
    >
  >;
  styles?: Partial<
    Record<
      | "base"
      | "plane"
      | "thumb"
      | "controls"
      | "eyedropper"
      | "sliders"
      | "hue"
      | "alpha"
      | "preview"
      | "swatch"
      | "field"
      | "label"
      | "input"
      | "swatches"
      | "option",
      React.CSSProperties
    >
  >;

  /** Hex colour, "#rrggbb" (or "#rrggbbaa" with `alpha`). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string) => void;
  /** Called when a drag ends, for expensive updates. */
  onValueCommit?: (hex: string) => void;
  /** Show an opacity slider. */
  alpha?: boolean;
  /** Preset colours shown under the sliders. */
  swatches?: string[];
  /** Show the hex text field. Default true. */
  showInput?: boolean;
  /** Show an eyedropper button where the browser supports it. Default true. */
  eyeDropper?: boolean;
  disabled?: boolean;
}

const checker =
  "bg-[conic-gradient(#ccc_25%,#fff_0_50%,#ccc_0_75%,#fff_0)] bg-[length:8px_8px] dark:bg-[conic-gradient(#555_25%,#333_0_50%,#555_0_75%,#333_0)]";

/** Drag inside an element: calls back with x/y in 0..1 (pointer capture, RTL unaware by design). */
function useDrag(onMove: (x: number, y: number) => void, onEnd?: () => void) {
  const el = useRef<HTMLDivElement>(null);
  const at = (e: React.PointerEvent) => {
    const r = el.current!.getBoundingClientRect();
    onMove(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height));
  };
  return {
    ref: el,
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      (e.currentTarget as HTMLElement).focus();
      at(e);
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) at(e);
    },
    onPointerUp: (e: React.PointerEvent) => {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) onEnd?.();
    },
  };
}

const keyStep = (e: React.KeyboardEvent, small: number, big: number) => (e.shiftKey ? big : small);

/**
 * Pick a colour: saturation/brightness area, hue and opacity sliders, hex
 * field, swatches and the system eyedropper. Every part works with the
 * keyboard (arrows, Shift for bigger steps).
 */
const ColorPicker = forwardRef<HTMLDivElement, ColorPickerProps>(
  (
    {
      classNames,
      styles,
      value,
      defaultValue = "#6366f1",
      onValueChange,
      onValueCommit,
      alpha = false,
      swatches,
      showInput = true,
      eyeDropper = true,
      disabled = false,
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [hex, setHex] = useControllable(value, defaultValue, onValueChange);
    const [hsva, setHsva] = useState<HSVA>(() => fromHex(hex) ?? { h: 0, s: 0, v: 0, a: 1 });
    const [text, setText] = useState(hex);
    // follow outside changes without losing the hue of greys
    const [seen, setSeen] = useState(hex);
    if (seen !== hex) {
      setSeen(hex);
      if (toHex(hsva, alpha) !== hex.toLowerCase()) {
        const next = fromHex(hex, hsva.h);
        if (next) setHsva(next);
      }
      setText(hex);
    }
    const update = (patch: Partial<HSVA>) => {
      if (disabled) return;
      const next = { ...hsva, ...patch };
      setHsva(next);
      const h = toHex(next, alpha);
      setText(h);
      if (h !== hex) setHex(h);
    };
    const commit = () => onValueCommit?.(toHex(hsva, alpha));

    const area = useDrag((x, y) => update({ s: x, v: 1 - y }), commit);
    const hue = useDrag((x) => update({ h: x * 360 }), commit);
    const opacity = useDrag((x) => update({ a: x }), commit);
    const pure = toHex({ h: hsva.h, s: 1, v: 1, a: 1 }, false);
    const solid = toHex({ ...hsva, a: 1 }, false);
    const hasDropper = eyeDropper && typeof window !== "undefined" && "EyeDropper" in window;

    const thumb =
      "pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--sb-thumb,#fff)] shadow-[0_0_0_1px_rgba(0,0,0,.3),0_1px_3px_rgba(0,0,0,.4)]";
    const track =
      "sb-touch [--sb-touch:24px] relative h-3 w-full cursor-pointer touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-content1";

    return (
      <div
        ref={ref}
        className={merge(
          cx("sb flex w-60 flex-col gap-3", disabled && "pointer-events-none opacity-50"),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <div
          {...area}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={t("Saturation and brightness")}
          aria-roledescription="2D slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(hsva.s * 100)}
          aria-valuetext={t(
            "Saturation {1}%, brightness {2}%",
            Math.round(hsva.s * 100),
            Math.round(hsva.v * 100),
          )}
          onKeyDown={(e) => {
            const d = keyStep(e, 0.01, 0.1);
            const m: Record<string, Partial<HSVA>> = {
              ArrowLeft: { s: clamp(hsva.s - d) },
              ArrowRight: { s: clamp(hsva.s + d) },
              ArrowUp: { v: clamp(hsva.v + d) },
              ArrowDown: { v: clamp(hsva.v - d) },
            };
            if (m[e.key]) {
              e.preventDefault();
              update(m[e.key]);
            }
          }}
          onKeyUp={commit}
          className={merge(
            "relative h-40 w-full cursor-crosshair touch-none rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-content1",
            classNames?.plane,
          )}
          style={{
            background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${pure})`,
            ...styles?.plane,
          }}
        >
          <span
            className={merge(cx(thumb), classNames?.thumb)}
            style={{
              left: `${hsva.s * 100}%`,
              top: `${(1 - hsva.v) * 100}%`,
              background: solid,
              ...styles?.thumb,
            }}
          />
        </div>

        <div
          className={merge("flex items-center gap-3", classNames?.controls)}
          style={styles?.controls}
        >
          {hasDropper && (
            <button
              type="button"
              aria-label={t("Pick a colour from the screen")}
              onClick={async () => {
                try {
                  const Dropper = (
                    window as unknown as {
                      EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> };
                    }
                  ).EyeDropper;
                  const r = await new Dropper().open();
                  const next = fromHex(r.sRGBHex, hsva.h);
                  if (next) update({ ...next, a: hsva.a });
                  commit();
                } catch {
                  /* cancelled */
                }
              }}
              className={merge(
                "sb inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-default-600 hover:bg-default-100 hover:text-foreground",
                classNames?.eyedropper,
              )}
              style={styles?.eyedropper}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="m2 22 1-1h3l9-9M3 21v-3l9-9M15 6l3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3Z" />
              </svg>
            </button>
          )}
          <div
            className={merge("flex flex-1 flex-col gap-2.5", classNames?.sliders)}
            style={styles?.sliders}
          >
            <div
              {...hue}
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-label={t("Hue")}
              aria-valuemin={0}
              aria-valuemax={360}
              aria-valuenow={Math.round(hsva.h)}
              aria-valuetext={`${Math.round(hsva.h)} degrees`}
              onKeyDown={(e) => {
                const d = keyStep(e, 1, 15);
                const next =
                  e.key === "ArrowRight" || e.key === "ArrowUp"
                    ? hsva.h + d
                    : e.key === "ArrowLeft" || e.key === "ArrowDown"
                      ? hsva.h - d
                      : e.key === "Home"
                        ? 0
                        : e.key === "End"
                          ? 360
                          : null;
                if (next === null) return;
                e.preventDefault();
                update({ h: clamp(next, 0, 360) });
              }}
              onKeyUp={commit}
              className={merge(cx(track), classNames?.hue)}
              style={{
                background:
                  "linear-gradient(to right,#f00,#ff0 17%,#0f0 33%,#0ff 50%,#00f 67%,#f0f 83%,#f00)",
                ...styles?.hue,
              }}
            >
              <span
                className={merge(cx(thumb, "top-1/2"), classNames?.thumb)}
                style={{
                  left: `${(hsva.h / 360) * 100}%`,
                  background: pure,
                  ...styles?.thumb,
                }}
              />
            </div>
            {alpha && (
              <div
                {...opacity}
                role="slider"
                tabIndex={disabled ? -1 : 0}
                aria-label={t("Opacity")}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(hsva.a * 100)}
                aria-valuetext={`${Math.round(hsva.a * 100)}%`}
                onKeyDown={(e) => {
                  const d = keyStep(e, 0.01, 0.1);
                  const next =
                    e.key === "ArrowRight" || e.key === "ArrowUp"
                      ? hsva.a + d
                      : e.key === "ArrowLeft" || e.key === "ArrowDown"
                        ? hsva.a - d
                        : e.key === "Home"
                          ? 0
                          : e.key === "End"
                            ? 1
                            : null;
                  if (next === null) return;
                  e.preventDefault();
                  update({ a: clamp(next) });
                }}
                onKeyUp={commit}
                className={merge(cx(track, checker), classNames?.alpha)}
                style={styles?.alpha}
              >
                <span
                  aria-hidden
                  className={merge("absolute inset-0 rounded-full", classNames?.preview)}
                  style={{
                    background: `linear-gradient(to right, transparent, ${solid})`,
                    ...styles?.preview,
                  }}
                />
                <span
                  className={merge(cx(thumb, "top-1/2"), classNames?.thumb)}
                  style={{
                    left: `${hsva.a * 100}%`,
                    background: toHex(hsva, true),
                    ...styles?.thumb,
                  }}
                />
              </div>
            )}
          </div>
          <span
            aria-hidden
            className={merge(
              cx(
                "relative size-8 shrink-0 overflow-hidden rounded-lg border border-default-200",
                checker,
              ),
              classNames?.swatch,
            )}
            style={styles?.swatch}
          >
            <span
              className={merge("absolute inset-0", classNames?.preview)}
              style={{ background: toHex(hsva, alpha), ...styles?.preview }}
            />
          </span>
        </div>

        {showInput && (
          <label
            className={merge(
              "flex items-center gap-2 rounded-lg bg-default-100 px-2.5 has-focus-visible:outline-2 has-focus-visible:outline-focus",
              classNames?.field,
            )}
            style={styles?.field}
          >
            <span
              className={merge("text-xs font-medium text-default-600", classNames?.label)}
              style={styles?.label}
            >
              HEX
            </span>
            <input
              value={text}
              disabled={disabled}
              spellCheck={false}
              aria-label={t("Hex colour")}
              onChange={(e) => {
                setText(e.target.value);
                const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`;
                const next = fromHex(v, hsva.h);
                if (next && /^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(v)) {
                  setHsva(alpha ? next : { ...next, a: 1 });
                  const h = toHex(alpha ? next : { ...next, a: 1 }, alpha);
                  if (h !== hex) setHex(h);
                }
              }}
              onBlur={() => {
                setText(toHex(hsva, alpha));
                commit();
              }}
              className={merge(
                "sb h-8 min-w-0 flex-1 bg-transparent font-mono text-sm text-foreground uppercase outline-none",
                classNames?.input,
              )}
              style={styles?.input}
            />
          </label>
        )}

        {swatches && swatches.length > 0 && (
          <div
            role="group"
            aria-label={t("Swatches")}
            className={merge("flex flex-wrap gap-1.5", classNames?.swatches)}
            style={styles?.swatches}
          >
            {swatches.map((c) => {
              const on = c.toLowerCase() === hex.toLowerCase();
              return (
                <button
                  key={c}
                  type="button"
                  aria-label={c}
                  aria-pressed={on}
                  disabled={disabled}
                  onClick={() => {
                    const next = fromHex(c, hsva.h);
                    if (next) update(alpha ? next : { ...next, a: 1 });
                    onValueCommit?.(c);
                  }}
                  className={merge(
                    cx(
                      "sb-touch [--sb-touch:32px] size-6 rounded-md border border-foreground/15 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                      on && "ring-2 ring-foreground ring-offset-2 ring-offset-content1",
                    ),
                    classNames?.option,
                  )}
                  style={{ background: c, ...styles?.option }}
                />
              );
            })}
          </div>
        )}
      </div>
    );
  },
);
ColorPicker.displayName = "ColorPicker";
export default ColorPicker;
