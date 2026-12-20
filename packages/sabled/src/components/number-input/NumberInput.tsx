import { describedBy } from "../../utils/describedBy";
import "../../styles/base.css";
import "../../styles/field-focus.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useRef, useState } from "react";
import { useFieldError } from "../form/context";
import { cx } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { FormValue } from "../../utils/FormValue";
import { useLatest } from "../../hooks/useLatest";
import type { SbSize } from "../../utils/props";

export type NumberInputVariant = "filled" | "faded" | "outlined" | "underlined" | "borderless";
export type NumberInputSize = SbSize;
export type NumberInputRadius = "none" | "sm" | "md" | "lg" | "full";

/** Inner parts of NumberInput that `classNames` can style. */
export type NumberInputSlot = "base" | "label" | "inputWrapper" | "input" | "stepper" | "helper";

export interface NumberInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size" | "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step"
> {
  /** Controlled value; `null` is empty. */
  value?: number | null;
  defaultValue?: number | null;
  /** Called with the new number (or `null` when cleared). */
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Amount added by the arrows and the stepper buttons. Shift or Page Up/Down moves 10 steps. */
  step?: number;
  /** Decimal places the value is rounded to. Defaults to the decimals of `step`. */
  precision?: number;
  /** How the value is shown when the field isn't focused, e.g. currency or percent. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Locale for formatting and parsing (defaults to the browser's). */
  locale?: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  errorMessage?: React.ReactNode;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** Hide the + and − buttons (the arrow keys still work). */
  hideStepper?: boolean;
  startContent?: React.ReactNode;
  endContent?: React.ReactNode;
  variant?: NumberInputVariant;
  size?: NumberInputSize;
  radius?: NumberInputRadius;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<NumberInputSlot, string>>;
  styles?: Partial<Record<NumberInputSlot, React.CSSProperties>>;
}

const sizeClass: Record<NumberInputSize, { box: string; label: string; text: string }> = {
  sm: { box: "h-8 text-sm", label: "text-xs", text: "text-xs mt-1" },
  md: { box: "h-10 text-sm", label: "text-sm", text: "text-sm mt-1.5" },
  lg: { box: "h-12 text-base", label: "text-base", text: "text-sm mt-2" },
};
const radiusClass: Record<NumberInputRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};
const variantClass = (variant: NumberInputVariant, invalid: boolean) => {
  if (invalid)
    return {
      filled:
        "border-2 border-transparent bg-danger-50 focus-within:border-danger-500 focus-within:bg-content1",
      outlined: "border-2 border-danger-300 focus-within:border-danger-500",
      faded: "border border-danger-200 bg-danger-50 focus-within:border-danger-500",
      underlined: "border-b-2 border-danger-300 bg-transparent focus-within:border-danger-500",
      borderless: "border-2 border-transparent bg-danger-50",
    }[variant];
  return {
    filled:
      "border-2 border-transparent bg-default-100 hover:bg-default-200 focus-within:border-default-400 focus-within:bg-content1",
    outlined: "border-2 border-default-300 focus-within:border-default-500",
    faded: "border border-default-200 bg-default-50 focus-within:border-default-400",
    underlined: "border-b-2 border-default-300 bg-transparent focus-within:border-default-500",
    borderless:
      "border-2 border-transparent bg-transparent hover:bg-default-100 focus-within:bg-default-100",
  }[variant];
};

const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;
const round = (n: number, p: number) => Number(n.toFixed(p));

/**
 * Arabic, Persian, Devanagari and other digits as 0–9: an Arabic keyboard types
 * ١٢٣, and the field shows them that way when the locale formats so.
 */
// the zero of each digit set Intl can format with (arab, arabext, deva, beng,
// guru, gujr, orya, tamldec, telu, knda, mlym, thai, laoo, tibt, mymr, khmr,
// mong, fullwide)
const zeros = [
  0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xe50, 0xed0, 0xf20,
  0x1040, 0x17e0, 0x1810, 0xff10,
];
const toLatinDigits = (text: string) =>
  text.replace(/[^\p{ASCII}]/gu, (c) => {
    const code = c.charCodeAt(0);
    const zero = zeros.find((z) => code >= z && code <= z + 9);
    return zero === undefined ? c : String(code - zero);
  });

/** Characters the locale uses for grouping and decimals, to parse what people type. */
const separators = (locale?: string) => {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  return {
    group: parts.find((p) => p.type === "group")?.value ?? ",",
    decimal: parts.find((p) => p.type === "decimal")?.value ?? ".",
  };
};

/** A field for numbers, with steppers, keyboard stepping, limits and formatting. */
const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      value,
      defaultValue = null,
      onValueChange,
      min,
      max,
      step = 1,
      precision: precisionProp,
      formatOptions,
      locale,
      label,
      description,
      errorMessage: errorMessageProp,
      invalid: isInvalidProp = false,
      disabled: isDisabled = false,
      readOnly: isReadOnly = false,
      required: isRequired = false,
      hideStepper = false,
      startContent,
      endContent,
      variant = "filled",
      size = "md",
      radius = "md",
      className,
      classNames,
      styles,
      id,
      placeholder,
      onBlur,
      onFocus,
      onKeyDown,
      name,
      ...props
    },
    ref,
  ) => {
    const field = useFieldError(name, errorMessageProp);
    const isInvalid = isInvalidProp || !!field.error;
    const errorMessage = field.error ?? errorMessageProp;
    const [current, setCurrent] = useControllable<number | null>(
      value,
      defaultValue,
      onValueChange,
    );
    const precision = precisionProp ?? decimals(step);
    const autoId = useId();
    const inputId = id ?? autoId;
    const helperId = `${inputId}-helper`;
    const [draft, setDraft] = useState<string | null>(null);
    const focused = draft !== null;
    const { group, decimal } = separators(locale);

    const clamp = (n: number) =>
      Math.min(max ?? Infinity, Math.max(min ?? -Infinity, round(n, precision)));
    const display = (n: number | null) =>
      n === null
        ? ""
        : focused
          ? String(n).replace(".", decimal)
          : new Intl.NumberFormat(locale, {
              maximumFractionDigits: precision,
              ...formatOptions,
            }).format(n);
    const parse = (text: string): number | null => {
      const cleaned = toLatinDigits(text)
        .replace(/\u2212/g, "-")
        .split(group)
        .join("")
        .replace(decimal, ".")
        .replace(/[^\d.-]/g, "");
      if (!cleaned) return null;
      const n = Number(cleaned);
      return Number.isFinite(n) ? n : null;
    };

    const commit = (n: number | null) => {
      field.clear();
      const next = n === null ? null : clamp(n);
      if (next !== current) setCurrent(next);
      return next;
    };
    const stepBy = (dir: 1 | -1, times = 1) => {
      if (isDisabled || isReadOnly) return;
      const base =
        (focused ? parse(draft) : null) ??
        current ??
        (dir > 0 ? (min ?? 0) - step : (max ?? 0) + step);
      const next = commit(base + dir * step * times);
      if (focused) setDraft(display(next));
    };

    // press and hold a stepper button to keep stepping (latest value each tick)
    const stepRef = useLatest(stepBy);
    const hold = useRef<number | undefined>(undefined);
    const stopHold = () => window.clearTimeout(hold.current);
    useEffect(() => {
      window.addEventListener("blur", stopHold);
      return () => {
        stopHold();
        window.removeEventListener("blur", stopHold);
      };
    }, [isDisabled, isReadOnly]);
    const startHold = (dir: 1 | -1) => {
      stepBy(dir);
      stopHold();
      const repeat = () => {
        hold.current = window.setTimeout(repeat, 60);
        stepRef.current(dir);
      };
      hold.current = window.setTimeout(repeat, 460);
    };

    const atMax = max !== undefined && current !== null && current >= max;
    const atMin = min !== undefined && current !== null && current <= min;
    const helper = isInvalid && errorMessage ? errorMessage : description;
    const s = sizeClass[size];

    const stepButton = (dir: 1 | -1) => (
      <button
        type="button"
        tabIndex={-1}
        aria-label={dir > 0 ? "Increase" : "Decrease"}
        aria-controls={inputId}
        disabled={isDisabled || isReadOnly || (dir > 0 ? atMax : atMin)}
        onPointerDown={(e) => {
          if (e.button !== 0) return; // primary button or touch only
          e.preventDefault(); // keep focus in the field
          startHold(dir);
        }}
        onLostPointerCapture={stopHold}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        className={cx(
          "sb sb-press sb-press-sm flex flex-1 items-center justify-center px-1.5 text-default-500 transition-colors hover:bg-default-200 hover:text-foreground disabled:pointer-events-none disabled:opacity-40",
          classNames?.stepper,
        )}
        style={styles?.stepper}
      >
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden>
          <path
            d={dir > 0 ? "M4 10l4-4 4 4" : "M4 6l4 4 4-4"}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    );

    return (
      <div className={cx("sb flex flex-col", className, classNames?.base)} style={styles?.base}>
        {label && (
          <label
            htmlFor={inputId}
            className={cx(
              "mb-1.5 block font-medium",
              s.label,
              isInvalid ? "text-danger-600" : "text-default-700",
              isRequired && "after:ms-1 after:text-danger-500 after:content-['*']",
              classNames?.label,
            )}
            style={styles?.label}
          >
            {label}
          </label>
        )}
        <div
          className={cx(
            "sb-field-focus flex items-stretch overflow-hidden transition-colors",
            s.box,
            variant !== "underlined" && radiusClass[radius],
            variantClass(variant, isInvalid),
            isDisabled && "pointer-events-none opacity-50",
            classNames?.inputWrapper,
          )}
          style={styles?.inputWrapper}
        >
          {startContent && (
            <span className="flex items-center ps-3 text-default-600">{startContent}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            type="text"
            inputMode={precision > 0 || (min ?? -1) < 0 ? "decimal" : "numeric"}
            role="spinbutton"
            autoComplete="off"
            aria-valuenow={current ?? undefined}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuetext={current === null ? undefined : display(current)}
            aria-invalid={isInvalid || undefined}
            aria-required={isRequired || undefined}
            disabled={isDisabled}
            readOnly={isReadOnly}
            placeholder={placeholder}
            value={draft ?? display(current)}
            onChange={(e) => {
              field.clear();
              setDraft(e.target.value);
              const n = parse(e.target.value);
              // typing updates the value live, but limits apply on blur
              if (n !== null && n !== current) setCurrent(round(n, precision));
              if (e.target.value === "" && current !== null) setCurrent(null);
            }}
            onFocus={(e) => {
              setDraft(current === null ? "" : String(current).replace(".", decimal));
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setDraft(null);
              if (focused) commit(parse(draft));
              onBlur?.(e);
            }}
            onKeyDown={(e) => {
              onKeyDown?.(e);
              if (e.defaultPrevented) return;
              const big = e.shiftKey ? 10 : 1;
              if (e.key === "ArrowUp") stepBy(1, big);
              else if (e.key === "ArrowDown") stepBy(-1, big);
              else if (e.key === "PageUp") stepBy(1, 10);
              else if (e.key === "PageDown") stepBy(-1, 10);
              else if (e.key === "Home" && min !== undefined) setDraft(display(commit(min)));
              else if (e.key === "End" && max !== undefined) setDraft(display(commit(max)));
              else if (e.key === "Enter" && focused) setDraft(display(commit(parse(draft))));
              else return;
              e.preventDefault();
            }}
            className={cx(
              "sb min-w-0 flex-1 bg-transparent px-3 font-medium tabular-nums text-foreground outline-none placeholder:text-default-500",
              classNames?.input,
            )}
            {...props}
            aria-describedby={describedBy(props["aria-describedby"], helper ? helperId : undefined)}
            style={styles?.input ? { ...props.style, ...styles?.input } : props.style}
          />
          {/* the plain number, not the formatted text ("1000", not "1,000") */}
          <FormValue
            name={name}
            value={current === null ? "" : String(current)}
            required={isRequired}
            disabled={isDisabled}
            onReset={() => setCurrent(defaultValue)}
          />
          {endContent && (
            <span className="flex items-center pe-3 text-default-600">{endContent}</span>
          )}
          {!hideStepper && (
            <div className="flex w-7 shrink-0 flex-col border-s border-default-200">
              {stepButton(1)}
              <span className="border-t border-default-200" />
              {stepButton(-1)}
            </div>
          )}
        </div>
        {helper && (
          <p
            id={helperId}
            className={cx(
              s.text,
              isInvalid && errorMessage ? "text-danger-600" : "text-default-500",
              classNames?.helper,
            )}
            style={styles?.helper}
          >
            {helper}
          </p>
        )}
      </div>
    );
  },
);

NumberInput.displayName = "NumberInput";

export default NumberInput;
