import "../../styles/base.css";
import "../../styles/motion.css";
import "./styles.css";
import React, { forwardRef, useId, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { finite } from "../../utils/finite";
import { useControllable } from "../../hooks/useControllable";
import { FormValue } from "../../utils/FormValue";
import type { SbColor, SbSize } from "../../utils/props";
import { t, useWords } from "../../utils/locale";

export interface RatingProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue" | "color"
> {
  classNames?: Partial<Record<"base" | "symbol" | "fill", string>>;
  styles?: Partial<Record<"base" | "symbol" | "fill", React.CSSProperties>>;

  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Number of symbols. Default 5. */
  count?: number;
  /** Allow halves (2.5). */
  allowHalf?: boolean;
  /** Parts each symbol can be filled in: 4 allows 3.25. `allowHalf` is the same as 2. */
  fractions?: number;
  /** Called with the value under the pointer, and with `null` when it leaves. */
  onHoverChange?: (value: number | null) => void;
  /** Fill only the picked symbol, not the ones before it (for faces). */
  highlightSelectedOnly?: boolean;
  /** Clicking the current value again clears it. Default true. */
  allowClear?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  size?: SbSize;
  color?: SbColor | "warning";
  /** Custom symbol (default a star). Gets filled with the colour. A function gives each value (from 1) its own. */
  icon?: React.ReactNode | ((value: number) => React.ReactNode);
  /** Symbol for the part that isn't filled (default the same as `icon`). */
  emptyIcon?: React.ReactNode | ((value: number) => React.ReactNode);
  /** Words for each value, read out and shown as a tooltip, e.g. ["Bad", …, "Great"]. */
  labels?: string[];
  /** Form field name. */
  name?: string;
  "aria-label"?: string;
}

const px: Record<SbSize, number> = { sm: 16, md: 22, lg: 30 };
const fill: Record<SbColor, string> = {
  default: "text-default-700",
  primary: "text-primary",
  secondary: "text-secondary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

const Star = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95z" />
  </svg>
);

/**
 * Star rating. Keyboard: arrows change the value (by parts with
 * `allowHalf` or `fractions`), Home/End jump; screen readers hear "3 of 5" (a slider).
 */
const Rating = forwardRef<HTMLDivElement, RatingProps>(
  (
    {
      classNames,
      styles,
      value,
      defaultValue = 0,
      onValueChange,
      count: countProp = 5,
      allowHalf = false,
      fractions,
      onHoverChange,
      highlightSelectedOnly = false,
      allowClear = true,
      readOnly = false,
      disabled = false,
      size = "md",
      color = "warning",
      icon,
      emptyIcon = icon,
      labels,
      name,
      className,
      onKeyDown,
      "aria-label": ariaLabel = t("Rating"),
      ...props
    },
    ref,
  ) => {
    useWords();
    const count = finite(countProp, 5);
    const [raw, setVal] = useControllable(value, defaultValue, onValueChange);
    const val = finite(raw);
    const [hover, setHoverState] = useState<number | null>(null);
    const hovered = useRef<number | null>(null);
    const setHover = (v: number | null) => {
      if (v === hovered.current) return;
      hovered.current = v;
      setHoverState(v);
      onHoverChange?.(v);
    };
    // bumps on each pick so the filled symbols pop in, one after another
    const [burst, setBurst] = useState(0);
    const id = useId();
    const parts = Math.max(1, Math.round(finite(fractions, allowHalf ? 2 : 1)));
    const round = (v: number) => Number(v.toFixed(2)); // thirds
    const interactive = !readOnly && !disabled;
    const shown = interactive ? (hover ?? val) : val;
    const s = px[size];
    const label = (v: number) => labels?.[Math.ceil(v) - 1] ?? t("{1} of {2}", round(v), count);
    const symbol = (own: RatingProps["icon"], i: number) =>
      (typeof own === "function" ? own(i + 1) : own) ?? <Star size={s} />;

    const pick = (v: number) => {
      if (!interactive) return;
      setHover(null);
      setBurst((b) => b + 1);
      setVal(allowClear && v === val ? 0 : v);
    };
    const at = (e: React.MouseEvent<HTMLElement>, i: number) => {
      if (parts === 1) return i + 1;
      const r = e.currentTarget.getBoundingClientRect();
      const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
      const from = (rtl ? r.right - e.clientX : e.clientX - r.left) / (r.width || 1);
      return i + Math.min(parts, Math.max(1, Math.ceil(from * parts))) / parts;
    };

    return (
      <div
        ref={ref}
        role={interactive ? "slider" : "img"}
        tabIndex={interactive ? 0 : undefined}
        aria-label={interactive ? ariaLabel : `${ariaLabel}: ${label(val)}`}
        aria-valuemin={interactive ? 0 : undefined}
        aria-valuemax={interactive ? count : undefined}
        aria-valuenow={interactive ? val : undefined}
        aria-valuetext={interactive ? label(val) : undefined}
        aria-disabled={disabled || undefined}
        aria-readonly={readOnly || undefined}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || !interactive) return;
          const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
          const up = ["ArrowUp", rtl ? "ArrowLeft" : "ArrowRight"];
          const down = ["ArrowDown", rtl ? "ArrowRight" : "ArrowLeft"];
          let next: number | null = null;
          if (up.includes(e.key))
            next = Math.min(count, (Math.floor(val * parts + 1e-6) + 1) / parts);
          else if (down.includes(e.key))
            next = Math.max(0, (Math.ceil(val * parts - 1e-6) - 1) / parts);
          else if (e.key === "Home") next = 0;
          else if (e.key === "End") next = count;
          if (next === null) return;
          e.preventDefault();
          setHover(null);
          setBurst((b) => b + 1);
          setVal(next);
        }}
        onMouseLeave={() => setHover(null)}
        className={merge(
          cx(
            "sb inline-flex items-center gap-0.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
            disabled && "opacity-50",
            interactive && "cursor-pointer",
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {Array.from({ length: count }, (_, i) => {
          const part =
            highlightSelectedOnly && Math.ceil(shown) !== i + 1
              ? 0
              : Math.max(0, Math.min(1, shown - i));
          return (
            <span
              key={i}
              aria-hidden
              title={interactive && labels ? labels[i] : undefined}
              onMouseEnter={interactive ? (e) => setHover(at(e, i)) : undefined}
              onMouseMove={interactive && parts > 1 ? (e) => setHover(at(e, i)) : undefined}
              onClick={interactive ? (e) => pick(at(e, i)) : undefined}
              className={merge(
                cx(
                  "relative inline-flex text-default-200 dark:text-default-300",
                  interactive &&
                    "sb-press sb-press-sm sb-touch [--sb-touch-width:0px] ease-[cubic-bezier(0.34,1.56,0.64,1)] [@media(hover:hover)]:hover:scale-125",
                ),
                classNames?.symbol,
              )}
              style={{ width: s, height: s, ...styles?.symbol }}
            >
              {symbol(emptyIcon, i)}
              <span
                key={burst}
                className={merge(
                  cx(
                    "absolute inset-y-0 start-0 overflow-hidden",
                    burst > 0 && part > 0 && "sb-pop",
                    fill[color],
                  ),
                  classNames?.fill,
                )}
                style={{
                  width: `${part * 100}%`,
                  animationDelay: `${i * 40}ms`,
                  animationFillMode: "backwards",
                  ...styles?.fill,
                }}
              >
                {symbol(icon, i)}
              </span>
            </span>
          );
        })}
        <FormValue id={id} name={name} value={String(val)} onReset={() => setVal(defaultValue)} />
      </div>
    );
  },
);
Rating.displayName = "Rating";
export default Rating;
