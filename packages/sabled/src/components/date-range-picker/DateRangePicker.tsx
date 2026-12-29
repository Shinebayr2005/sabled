import "../../styles/base.css";
import "../field-base/styles.css";
import "../picker-base/styles.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { say } from "../../utils/words";
import { dateFormatter, formatDate, type DateFormat } from "../../utils/date";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import { useFieldError } from "../form/context";
import { PickerField } from "../../utils/picker";
import type { FieldBaseProps } from "../../utils/field";
import Calendar, { sameDay, startOfDay } from "../date-picker/Calendar";
import { pageLocale, t, useWords } from "../../utils/locale";

export type DateRange = { start: Date; end: Date };

export interface DateRangePreset {
  label: string;
  /** The range, or a function that returns it when clicked (so "Last 7 days" stays current). */
  value: DateRange | (() => DateRange);
}

export interface DateRangePickerProps extends FieldBaseProps {
  classNames?: Partial<
    Record<
      | "wrapper"
      | "content"
      | "presets"
      | "preset"
      | "calendar"
      | "hint"
      | "base"
      | "label"
      | "helper"
      | "trigger"
      | "panel",
      string
    >
  >;
  styles?: Partial<
    Record<
      | "wrapper"
      | "content"
      | "presets"
      | "preset"
      | "calendar"
      | "hint"
      | "base"
      | "label"
      | "helper"
      | "trigger"
      | "panel",
      React.CSSProperties
    >
  >;

  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onValueChange?: (value: DateRange | null) => void;
  /** Quick picks shown beside the calendar. */
  presets?: DateRangePreset[];
  minValue?: Date;
  maxValue?: Date;
  isDateUnavailable?: (date: Date) => boolean;
  /** Longest allowed range in days. */
  maxDays?: number;
  locale?: string;
  /**
   * How the date is written: a pattern such as "YYYY.MM.DD" or "YYYY оны M сарын D",
   * or a function. Wins over `formatOptions`.
   */
  format?: DateFormat;
  formatOptions?: Intl.DateTimeFormatOptions;
  placeholder?: string;
  clearable?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Field name; posts `name` as "YYYY-MM-DD/YYYY-MM-DD". */
  name?: string;
  id?: string;
  className?: string;
}

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const DAY = 86400000;

/** Helpers for common presets: `rangePresets.lastDays(7)`, `rangePresets.thisMonth()`. */
export const rangePresets = {
  lastDays: (n: number, label = t("Last {1} days", n)): DateRangePreset => ({
    label,
    value: () => {
      const end = startOfDay(new Date());
      return { start: new Date(end.getTime() - (n - 1) * DAY), end };
    },
  }),
  thisMonth: (label = t("This month")): DateRangePreset => ({
    label,
    value: () => {
      const d = new Date();
      return {
        start: new Date(d.getFullYear(), d.getMonth(), 1),
        end: new Date(d.getFullYear(), d.getMonth() + 1, 0),
      };
    },
  }),
  lastMonth: (label = t("Last month")): DateRangePreset => ({
    label,
    value: () => {
      const d = new Date();
      return {
        start: new Date(d.getFullYear(), d.getMonth() - 1, 1),
        end: new Date(d.getFullYear(), d.getMonth(), 0),
      };
    },
  }),
};

/**
 * Pick a start and an end date: click the first day, then the last (the
 * range previews as you hover). Optional presets such as "Last 7 days".
 */
const DateRangePicker = forwardRef<HTMLDivElement, DateRangePickerProps>(
  (
    {
      classNames,
      styles,
      value,
      defaultValue = null,
      onValueChange,
      presets,
      minValue,
      maxValue,
      isDateUnavailable,
      maxDays,
      locale = pageLocale(),
      format,
      formatOptions = { year: "numeric", month: "short", day: "numeric" },
      placeholder = "Start date – End date",
      clearable = true,
      open: openProp,
      onOpenChange,
      name,
      ...field
    },
    ref,
  ) => {
    useWords();
    const [val, setVal] = useControllable(value, defaultValue, onValueChange);
    const [innerOpen, setInnerOpen] = useState(false);
    const open = openProp ?? innerOpen;
    const [anchor, setAnchor] = useState<Date | null>(null);
    const [hover, setHover] = useState<Date | null>(null);
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);
    const form = useFieldError(name, field.errorMessage, undefined, value);
    const setOpen = (o: boolean) => {
      setInnerOpen(o);
      onOpenChange?.(o);
      setAnchor(null);
      setHover(null);
    };
    const commit = (r: DateRange | null) => {
      form.clear();
      setVal(r);
    };
    const tooLong = (a: Date, b: Date) =>
      !!maxDays && Math.abs(b.getTime() - a.getTime()) / DAY + 1 > maxDays;

    const pick = (d: Date) => {
      if (!anchor) {
        setAnchor(d);
        return;
      }
      const [start, end] = d < anchor ? [d, anchor] : [anchor, d];
      commit({ start, end });
      setOpen(false);
    };
    const fmt = format
      ? { format: (d: Date) => formatDate(d, format, locale) }
      : dateFormatter(locale, formatOptions);
    const display = val
      ? sameDay(val.start, val.end)
        ? fmt.format(val.start)
        : `${fmt.format(val.start)} – ${fmt.format(val.end)}`
      : null;
    const range = anchor
      ? { start: anchor, end: hover && !tooLong(anchor, hover) ? hover : anchor }
      : { start: val?.start ?? null, end: val?.end ?? null };

    return (
      <div
        ref={root}
        className={merge(
          cx(field.fullWidth === false ? "inline-block" : "w-full"),
          classNames?.wrapper,
        )}
        style={styles?.wrapper}
      >
        <PickerField
          onFormReset={() => setVal(defaultValue)}
          {...field}
          invalid={field.invalid || !!form.error}
          errorMessage={form.error ?? field.errorMessage}
          open={open}
          onOpenChange={setOpen}
          popup="dialog"
          icon={<Icon name="calendar" size={16} />}
          display={display}
          hasValue={!!val}
          placeholder={say(locale, placeholder)}
          clearLabel={say(locale, "Clear")}
          onClear={clearable ? () => commit(null) : undefined}
          name={name}
          formValue={val ? `${iso(val.start)}/${iso(val.end)}` : undefined}
          panelLabel={say(locale, "Choose dates")}
          classNames={classNames}
          styles={styles}
        >
          <div
            className={merge("flex max-sm:flex-col", classNames?.content)}
            style={styles?.content}
          >
            {presets && presets.length > 0 && (
              <ul
                aria-label={say(locale, "Presets")}
                className={merge(
                  "flex shrink-0 flex-wrap gap-0.5 border-default-200 p-2 max-sm:border-b sm:w-36 sm:flex-col sm:border-e",
                  classNames?.presets,
                )}
                style={styles?.presets}
              >
                {presets.map((p) => (
                  <li key={p.label}>
                    <button
                      type="button"
                      onClick={() => {
                        commit(typeof p.value === "function" ? p.value() : p.value);
                        setOpen(false);
                      }}
                      className={merge(
                        "sb sb-press w-full rounded-md px-2.5 py-1.5 text-start text-sm text-default-700 hover:bg-default-100 hover:text-foreground",
                        classNames?.preset,
                      )}
                      style={styles?.preset}
                    >
                      {p.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className={merge("p-3", classNames?.calendar)} style={styles?.calendar}>
              <Calendar
                range={range}
                onChange={pick}
                onDayHover={anchor ? setHover : undefined}
                minValue={minValue}
                maxValue={maxValue}
                isDateUnavailable={(d) =>
                  !!isDateUnavailable?.(d) || (!!anchor && tooLong(anchor, d))
                }
                locale={locale}
              />
              <p
                aria-live="polite"
                className={merge("mt-2 text-xs text-default-500", classNames?.hint)}
                style={styles?.hint}
              >
                {say(locale, anchor ? "Now pick the end date" : "Pick the start date")}
              </p>
            </div>
          </div>
        </PickerField>
      </div>
    );
  },
);
DateRangePicker.displayName = "DateRangePicker";
export default DateRangePicker;
