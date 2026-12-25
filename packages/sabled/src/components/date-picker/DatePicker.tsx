import "../../styles/base.css";
import "../../styles/required.css";
import "../../styles/float.css";
import "./styles.css";
import React, { forwardRef, useId, useRef } from "react";
import { useFieldError } from "../form/context";
import Portal from "../../utils/Portal";
import { FormValue } from "../../utils/FormValue";
import { announce } from "../../utils/announce";
import { cx } from "../../utils/cx";
import { dateFormatter, formatDate, type DateFormat } from "../../utils/date";
import { useControllable } from "../../hooks/useControllable";
import { useDismiss } from "../../hooks/useDismiss";
import { useFloating } from "../../hooks/useFloating";
import { usePresence } from "../../hooks/usePresence";
import Calendar, { type CalendarProps } from "./Calendar";
import type { SbSize } from "../../utils/props";
import { inert } from "../../utils/inert";

export type DatePickerVariant = "filled" | "faded" | "outlined" | "underlined" | "borderless";

/** Inner parts of DatePicker that `classNames` can style. */
export type DatePickerSlot = "base" | "label" | "inputWrapper" | "popover" | "helper";

export interface DatePickerProps extends Pick<
  CalendarProps,
  "minValue" | "maxValue" | "isDateUnavailable" | "locale" | "firstDayOfWeek" | "defaultMonth"
> {
  /** Controlled date; `null` is empty. */
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  /** Same as `onChange`; matches the other form components. */
  onValueChange?: (date: Date | null) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  errorMessage?: React.ReactNode;
  placeholder?: string;
  /**
   * How the date is written: a pattern such as "YYYY.MM.DD" or "YYYY оны M сарын D",
   * or a function. Wins over `formatOptions`.
   */
  format?: DateFormat;
  /** How the date is written in the field. */
  formatOptions?: Intl.DateTimeFormatOptions;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** Show a button that empties the field. */
  clearable?: boolean;
  /** Form name; submits the date as `YYYY-MM-DD`. */
  name?: string;
  variant?: DatePickerVariant;
  size?: SbSize;
  /** Controlled open state of the calendar. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<DatePickerSlot, string>>;
  styles?: Partial<Record<DatePickerSlot, React.CSSProperties>>;
}

const sizeClass: Record<SbSize, { box: string; label: string }> = {
  sm: { box: "h-8 text-xs", label: "text-xs" },
  md: { box: "h-10 text-sm", label: "text-sm" },
  lg: { box: "h-12 text-base", label: "text-base" },
};
const variantClass = (variant: DatePickerVariant, invalid: boolean, open: boolean) => {
  if (invalid)
    return {
      filled: "border-2 border-transparent bg-danger-50 hover:bg-danger-100",
      outlined: "border-2 border-danger-300",
      faded: "border border-danger-200 bg-danger-50",
      underlined: "border-b-2 border-danger-300 bg-transparent",
      borderless: "border-2 border-transparent bg-danger-50",
    }[variant];
  return {
    filled: cx(
      "border-2",
      open
        ? "bg-content1 border-default-400"
        : "border-transparent bg-default-100 hover:bg-default-200",
    ),
    outlined: cx("border-2", open ? "border-default-500" : "border-default-300"),
    faded: cx("border bg-default-50", open ? "border-default-400" : "border-default-200"),
    underlined: cx("border-b-2 bg-transparent", open ? "border-default-500" : "border-default-300"),
    borderless: cx(
      "border-2 border-transparent",
      open ? "bg-default-100" : "bg-transparent hover:bg-default-100",
    ),
  }[variant];
};

const defaultFormat: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "short",
  day: "numeric",
};

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** A field that opens a calendar to pick a date. */
const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(function DatePicker(
  {
    value,
    defaultValue = null,
    onChange,
    onValueChange,
    label,
    description,
    errorMessage: errorMessageProp,
    placeholder = "Select a date",
    format,
    formatOptions = defaultFormat,
    invalid: isInvalidProp = false,
    disabled: isDisabled = false,
    required: isRequired = false,
    clearable: isClearable = true,
    name,
    variant = "filled",
    size = "md",
    open: isOpen,
    onOpenChange,
    minValue,
    maxValue,
    isDateUnavailable,
    locale,
    firstDayOfWeek,
    defaultMonth,
    className,
    classNames,
    styles,
  },
  ref,
) {
  const field = useFieldError(name, errorMessageProp);
  const isInvalid = isInvalidProp || !!field.error;
  const errorMessage = field.error ?? errorMessageProp;
  const [date, setDateState] = useControllable<Date | null>(value, defaultValue, (next) => {
    onChange?.(next);
    if (onChange !== onValueChange) onValueChange?.(next);
  });
  const setDate = (d: Date | null) => {
    field.clear();
    setDateState(d);
  };
  const [open, setOpen] = useControllable(isOpen, false, onOpenChange);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const helperId = `${id}-helper`;
  const presence = usePresence(open);
  const { style, side } = useFloating(wrapperRef, panelRef, presence.mounted, "bottom-start", 6);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };
  useDismiss(open, [wrapperRef, panelRef], (reason) => close(reason === "escape"));

  const helper = isInvalid && errorMessage ? errorMessage : description;
  const s = sizeClass[size];
  const write = (d: Date) =>
    format ? formatDate(d, format, locale) : dateFormatter(locale, formatOptions).format(d);
  const text = date && write(date);

  return (
    <div
      ref={ref}
      className={cx("sb flex flex-col", className, classNames?.base)}
      style={styles?.base}
    >
      {label && (
        <span
          id={labelId}
          className={cx(
            "mb-1.5 block font-medium",
            s.label,
            isInvalid ? "text-danger-600" : "text-default-700",
            isRequired && "sb-required",
            classNames?.label,
          )}
          style={styles?.label}
        >
          {label}
        </span>
      )}
      <div
        ref={wrapperRef}
        className={cx(
          "relative flex items-center transition-colors",
          variant !== "underlined" && "rounded-md",
          s.box,
          variantClass(variant, isInvalid, open),
          isDisabled && "pointer-events-none opacity-50",
          classNames?.inputWrapper,
        )}
        style={styles?.inputWrapper}
      >
        <button
          ref={triggerRef}
          type="button"
          disabled={isDisabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-labelledby={label ? `${labelId} ${valueId}` : valueId}
          aria-describedby={helper ? helperId : undefined}
          data-invalid={isInvalid || undefined}
          onClick={() => setOpen(!open)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && !open) {
              e.preventDefault();
              setOpen(true);
            }
          }}
          className="sb flex h-full min-w-0 flex-1 items-center gap-2 rounded-[inherit] px-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <svg
            viewBox="0 0 16 16"
            width="16"
            height="16"
            fill="none"
            aria-hidden
            className="shrink-0 text-default-500"
          >
            <rect
              x="2.25"
              y="3.25"
              width="11.5"
              height="10.5"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <path
              d="M2.5 6.5h11M5.5 2v2.5M10.5 2v2.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <span
            id={valueId}
            className={cx("truncate", text ? "text-foreground" : "text-default-600")}
          >
            {text ?? placeholder}
          </span>
        </button>
        {isClearable && date && !isDisabled && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={() => {
              setDate(null);
              triggerRef.current?.focus();
            }}
            className="sb sb-press sb-press-sm me-1.5 inline-flex size-6 pointer-coarse:size-8! shrink-0 items-center justify-center rounded-md text-default-600 hover:bg-default-200 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus"
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
              <path
                d="M4.5 4.5l7 7m0-7l-7 7"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
        <FormValue
          name={name}
          value={date ? iso(date) : ""}
          required={isRequired}
          disabled={isDisabled}
          onReset={() => setDateState(defaultValue)}
        />
      </div>
      {helper && (
        <p
          id={helperId}
          className={cx(
            "mt-1.5 text-sm",
            isInvalid && errorMessage ? "text-danger-600" : "text-default-500",
            classNames?.helper,
          )}
          style={styles?.helper}
        >
          {helper}
        </p>
      )}
      {presence.mounted && (
        <Portal>
          <div
            ref={panelRef}
            data-state={presence.state}
            inert={inert(presence.state === "closed")}
            data-side={side}
            role="dialog"
            aria-label={typeof label === "string" ? `Choose ${label.toLowerCase()}` : "Choose date"}
            style={{ ...style, ...styles?.popover }}
            // Tab past the last button: focus left the calendar, so close it
            onBlur={(e) => {
              const to = e.relatedTarget as Node | null;
              if (to && !panelRef.current?.contains(to) && !wrapperRef.current?.contains(to))
                close(false);
            }}
            className={cx(
              "sb sb-float z-[1050] rounded-xl border border-default-200 bg-content1 p-3 text-foreground shadow-lg",
              classNames?.popover,
            )}
          >
            <Calendar
              value={date}
              onChange={(d) => {
                setDate(d);
                close(true);
                // focus is back before the new value is: NVDA reads the old date there
                announce(write(d));
              }}
              minValue={minValue}
              maxValue={maxValue}
              isDateUnavailable={isDateUnavailable}
              locale={locale}
              firstDayOfWeek={firstDayOfWeek}
              defaultMonth={defaultMonth}
              // the person just opened the calendar: focus goes to the selected day
              // eslint-disable-next-line jsx-a11y/no-autofocus
              autoFocus
            />
          </div>
        </Portal>
      )}
    </div>
  );
});

DatePicker.displayName = "DatePicker";

export default DatePicker;
