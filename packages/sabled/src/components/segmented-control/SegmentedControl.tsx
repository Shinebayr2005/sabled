import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { FormValue } from "../../utils/FormValue";
import type { SbColor, SbSize } from "../../utils/props";

export interface SegmentedOption {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue" | "color"
> {
  classNames?: Partial<Record<"base" | "cursor" | "item", string>>;
  styles?: Partial<Record<"base" | "cursor" | "item", React.CSSProperties>>;

  /** Strings, or objects with a label, icon or disabled flag. */
  options: (string | SegmentedOption)[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: SbSize;
  /** Colour of the selected segment. `default` is a raised white/grey pill. */
  color?: SbColor;
  radius?: "md" | "full";
  fullWidth?: boolean;
  disabled?: boolean;
  /** Form field name: a hidden input carries the value. */
  name?: string;
}

const sizes: Record<SbSize, string> = {
  sm: "h-7 px-2.5 text-xs gap-1",
  md: "h-8 px-3 text-sm gap-1.5",
  lg: "h-10 px-4 text-base gap-2",
};
const thumb: Record<SbColor, string> = {
  default: "bg-content1 shadow-small dark:bg-default-200",
  primary: "bg-primary shadow-small",
  secondary: "bg-secondary shadow-small",
  success: "bg-success shadow-small",
  warning: "bg-warning shadow-small",
  danger: "bg-danger shadow-small",
};
const onText: Record<SbColor, string> = {
  default: "aria-checked:text-foreground",
  primary: "aria-checked:text-primary-foreground",
  secondary: "aria-checked:text-secondary-foreground",
  success: "aria-checked:text-success-foreground",
  warning: "aria-checked:text-warning-foreground",
  danger: "aria-checked:text-danger-foreground",
};

/**
 * Pick one of a few options, shown as a pill bar with a sliding thumb (the
 * iOS / antd Segmented control). Arrow keys move and select.
 */
const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  (
    {
      classNames,
      styles,
      options,
      value,
      defaultValue,
      onValueChange,
      size = "md",
      color = "default",
      radius = "md",
      fullWidth = false,
      disabled = false,
      name,
      className,
      ...props
    },
    ref,
  ) => {
    const items = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
    const initial = defaultValue ?? items.find((i) => !i.disabled)?.value ?? "";
    const [current, setCurrent] = useControllable(value, initial, onValueChange);
    const root = useRef<HTMLDivElement>(null);
    const thumbRef = useRef<HTMLSpanElement>(null);
    const moved = useRef(false);
    const id = useId();
    useImperativeHandle(ref, () => root.current!, []);

    // Place the thumb under the selected segment; no animation on first paint.
    useLayoutEffect(() => {
      const el = root.current?.querySelector<HTMLElement>('[aria-checked="true"]');
      const t = thumbRef.current;
      if (!t) return;
      if (!el) {
        t.style.opacity = "0";
        return;
      }
      const place = () => {
        t.style.width = `${el.offsetWidth}px`;
        t.style.transform = `translateX(${el.offsetLeft}px)`;
        t.style.opacity = "1";
      };
      if (!moved.current) t.style.transition = "none";
      place();
      if (!moved.current) {
        void t.offsetWidth;
        t.style.transition = "";
        moved.current = true;
      }
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(place) : null;
      ro?.observe(root.current!);
      return () => ro?.disconnect();
    }, [current, items.length, size]);

    const pick = (v: string) => {
      if (v !== current) setCurrent(v);
    };

    const onKey = (e: React.KeyboardEvent) => {
      const enabled = items.filter((i) => !i.disabled && !disabled);
      const i = enabled.findIndex((x) => x.value === current);
      const rtl = root.current && getComputedStyle(root.current).direction === "rtl";
      const fwd = rtl ? "ArrowLeft" : "ArrowRight";
      const back = rtl ? "ArrowRight" : "ArrowLeft";
      let to = -1;
      if (e.key === fwd || e.key === "ArrowDown") to = (i + 1) % enabled.length;
      else if (e.key === back || e.key === "ArrowUp")
        to = (i - 1 + enabled.length) % enabled.length;
      else if (e.key === "Home") to = 0;
      else if (e.key === "End") to = enabled.length - 1;
      if (to < 0 || !enabled.length) return;
      e.preventDefault();
      const v = enabled[to].value;
      pick(v);
      root.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(v)}"]`)?.focus();
    };

    const round = radius === "full" ? "rounded-full" : "rounded-lg";
    return (
      // Focus sits on the radios inside (roving tabindex); the group only routes keys.
      // eslint-disable-next-line jsx-a11y/interactive-supports-focus
      <div
        ref={root}
        role="radiogroup"
        aria-disabled={disabled || undefined}
        onKeyDown={onKey}
        className={merge(
          cx(
            "sb relative isolate min-w-0 max-w-full items-center bg-default-100 p-1",
            fullWidth ? "flex w-full" : "inline-flex",
            round,
            disabled && "opacity-50",
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <span
          ref={thumbRef}
          aria-hidden
          className={merge(
            cx(
              "pointer-events-none absolute inset-y-1 start-0 -z-10 transition-[transform,width] duration-300 ease-[cubic-bezier(0.34,1.2,0.64,1)] motion-reduce:transition-none",
              radius === "full" ? "rounded-full" : "rounded-md",
              thumb[color],
            ),
            classNames?.cursor,
          )}
          style={styles?.cursor}
        />
        {items.map((it) => {
          const on = it.value === current;
          const off = disabled || it.disabled;
          return (
            <button
              key={it.value}
              id={`${id}-${it.value}`}
              type="button"
              role="radio"
              aria-checked={on}
              data-value={it.value}
              tabIndex={on || (!current && it === items[0]) ? 0 : -1}
              disabled={off}
              onClick={() => pick(it.value)}
              className={merge(
                cx(
                  "sb sb-press inline-flex min-w-0 items-center justify-center font-medium whitespace-nowrap text-default-600 transition-colors duration-200 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50",
                  sizes[size],
                  radius === "full" ? "rounded-full" : "rounded-md",
                  fullWidth && "flex-1",
                  onText[color],
                ),
                classNames?.item,
              )}
              style={styles?.item}
            >
              {it.icon}
              <span className="min-w-0 truncate">{it.label}</span>
            </button>
          );
        })}
        <FormValue name={name} value={current} onReset={() => setCurrent(initial)} />
      </div>
    );
  },
);
SegmentedControl.displayName = "SegmentedControl";
export default SegmentedControl;
