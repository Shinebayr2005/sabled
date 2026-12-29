import "../../styles/base.css";
import "../field-base/styles.css";
import "../picker-base/styles.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { cx } from "../../utils/cx";
import { say } from "../../utils/words";
import { dateFormatter, formatDate, type DateFormat } from "../../utils/date";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import { useFieldError } from "../form/context";
import { PickerField } from "../../utils/picker";
import type { FieldBaseProps } from "../../utils/field";
import { pageLocale, useWords } from "../../utils/locale";

interface Common extends FieldBaseProps {
  classNames?: Partial<Record<"base" | "label" | "helper" | "trigger" | "panel", string>>;
  styles?: Partial<Record<"base" | "label" | "helper" | "trigger" | "panel", React.CSSProperties>>;
  /** First day of the chosen month (MonthPicker) or Jan 1 of the year (YearPicker). */
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (value: Date | null) => void;
  minValue?: Date;
  maxValue?: Date;
  locale?: string;
  /**
   * How the value is written: a pattern such as "YYYY.MM" or "YYYY оны M сар",
   * or a function.
   */
  format?: DateFormat;
  placeholder?: string;
  clearable?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Field name; posts "YYYY-MM" or "YYYY". */
  name?: string;
  id?: string;
  className?: string;
}
export type MonthPickerProps = Common;
export type YearPickerProps = Common;

interface GridProps {
  mode: "month" | "year";
  value: Date | null;
  onPick: (d: Date) => void;
  minValue?: Date;
  maxValue?: Date;
  locale?: string;
}

/** 3×4 grid of months (with a year switcher) or 12 years; arrow keys move. */
function PeriodGrid({ mode, value, onPick, minValue, maxValue, locale = pageLocale() }: GridProps) {
  useWords();
  const now = new Date();
  const [year, setYear] = useState((value ?? now).getFullYear());
  const decade = Math.floor(year / 12) * 12;
  const [focus, setFocus] = useState(mode === "month" ? (value ?? now).getMonth() : year - decade);
  const grid = useRef<HTMLDivElement>(null);
  const cells =
    mode === "month"
      ? Array.from({ length: 12 }, (_, m) => new Date(year, m, 1))
      : Array.from({ length: 12 }, (_, i) => new Date(decade + i, 0, 1));
  const lo =
    minValue &&
    (mode === "month"
      ? new Date(minValue.getFullYear(), minValue.getMonth(), 1)
      : new Date(minValue.getFullYear(), 0, 1));
  const hi =
    maxValue &&
    (mode === "month"
      ? new Date(maxValue.getFullYear(), maxValue.getMonth(), 1)
      : new Date(maxValue.getFullYear(), 0, 1));
  const off = (d: Date) => (!!lo && d < lo) || (!!hi && d > hi);
  const same = (d: Date) =>
    !!value &&
    d.getFullYear() === value.getFullYear() &&
    (mode === "year" || d.getMonth() === value.getMonth());
  const isNow = (d: Date) =>
    d.getFullYear() === now.getFullYear() && (mode === "year" || d.getMonth() === now.getMonth());
  const label = (d: Date) =>
    mode === "month"
      ? dateFormatter(locale, { month: "short" }).format(d)
      : String(d.getFullYear());
  const full = (d: Date) =>
    mode === "month"
      ? dateFormatter(locale, { month: "long", year: "numeric" }).format(d)
      : String(d.getFullYear());
  const shift = (n: number) => (mode === "month" ? setYear(year + n) : setYear(year + n * 12));
  const move = (to: number) => {
    if (to < 0) {
      shift(-1);
      setFocus(to + 12);
    } else if (to > 11) {
      shift(1);
      setFocus(to - 12);
    } else setFocus(to);
    requestAnimationFrame(() =>
      grid.current?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus(),
    );
  };
  const nav =
    "sb-press sb-press-sm inline-flex size-8 items-center justify-center rounded-lg text-default-600 hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus";
  return (
    // like Calendar: screen readers leave the arrow keys to the grid
    <div
      role="application"
      aria-label={say(locale, mode === "month" ? "Months" : "Years")}
      className="w-64 p-3"
    >
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label={say(locale, mode === "month" ? "Previous year" : "Previous years")}
          onClick={() => shift(-1)}
          className={nav}
        >
          <Icon name="chevronLeft" size={16} className="rtl:rotate-180" />
        </button>
        <span aria-live="polite" className="text-sm font-semibold text-foreground">
          {mode === "month" ? year : `${decade} – ${decade + 11}`}
        </span>
        <button
          type="button"
          aria-label={say(locale, mode === "month" ? "Next year" : "Next years")}
          onClick={() => shift(1)}
          className={nav}
        >
          <Icon name="chevronRight" size={16} className="rtl:rotate-180" />
        </button>
      </div>
      <div
        ref={grid}
        role="grid"
        aria-label={mode === "month" ? String(year) : say(locale, "Years")}
        className="grid grid-cols-3 gap-1"
      >
        {[0, 1, 2, 3].map((r) => (
          <div role="row" key={r} className="contents">
            {cells.slice(r * 3, r * 3 + 3).map((d, k) => {
              const i = r * 3 + k;
              const on = same(d);
              const disabled = off(d);
              return (
                <div role="gridcell" key={i} aria-selected={on || undefined}>
                  <button
                    type="button"
                    tabIndex={i === focus ? 0 : -1}
                    data-autofocus={i === focus || undefined}
                    aria-label={full(d)}
                    aria-current={isNow(d) ? "date" : undefined}
                    aria-disabled={disabled || undefined}
                    onClick={() => !disabled && onPick(d)}
                    onFocus={() => setFocus(i)}
                    onKeyDown={(e) => {
                      const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
                      const m: Record<string, number> = {
                        ArrowLeft: rtl ? 1 : -1,
                        ArrowRight: rtl ? -1 : 1,
                        ArrowUp: -3,
                        ArrowDown: 3,
                      };
                      if (e.key in m) {
                        e.preventDefault();
                        move(i + m[e.key]);
                      } else if (e.key === "PageUp" || e.key === "PageDown") {
                        e.preventDefault();
                        shift(e.key === "PageUp" ? -1 : 1);
                      }
                    }}
                    className={cx(
                      "sb h-10 w-full rounded-lg text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus",
                      on
                        ? "bg-primary font-semibold text-primary-foreground"
                        : disabled
                          ? "cursor-not-allowed text-default-300"
                          : "text-foreground hover:bg-default-100",
                      isNow(d) && !on && "font-semibold text-primary-600",
                    )}
                  >
                    {label(d)}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function makePicker(mode: "month" | "year") {
  const Picker = forwardRef<HTMLDivElement, Common>(
    (
      {
        value,
        defaultValue = null,
        onValueChange,
        minValue,
        maxValue,
        locale = pageLocale(),
        format,
        placeholder = mode === "month" ? "Pick a month" : "Pick a year",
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
      const setOpen = (o: boolean) => {
        setInnerOpen(o);
        onOpenChange?.(o);
      };
      const root = useRef<HTMLDivElement>(null);
      useImperativeHandle(ref, () => root.current!, []);
      const form = useFieldError(name, field.errorMessage, undefined, value);
      const commit = (d: Date | null) => {
        form.clear();
        setVal(d);
      };
      const display = !val
        ? null
        : format
          ? formatDate(val, format, locale)
          : mode === "month"
            ? dateFormatter(locale, { month: "long", year: "numeric" }).format(val)
            : String(val.getFullYear());
      return (
        <div ref={root} className={cx(field.fullWidth === false ? "inline-block" : "w-full")}>
          <PickerField
            onFormReset={() => setVal(defaultValue)}
            {...field}
            invalid={field.invalid || !!form.error}
            errorMessage={form.error ?? field.errorMessage}
            open={open}
            onOpenChange={setOpen}
            popup="grid"
            icon={<Icon name="calendar" size={16} />}
            display={display}
            hasValue={!!val}
            placeholder={say(locale, placeholder)}
            clearLabel={say(locale, "Clear")}
            onClear={clearable ? () => commit(null) : undefined}
            name={name}
            formValue={
              val
                ? mode === "month"
                  ? `${val.getFullYear()}-${String(val.getMonth() + 1).padStart(2, "0")}`
                  : String(val.getFullYear())
                : undefined
            }
            panelLabel={say(locale, mode === "month" ? "Choose month" : "Choose year")}
          >
            <PeriodGrid
              mode={mode}
              value={val}
              onPick={(d) => {
                commit(d);
                setOpen(false);
              }}
              minValue={minValue}
              maxValue={maxValue}
              locale={locale}
            />
          </PickerField>
        </div>
      );
    },
  );
  return Picker;
}

/** Pick a month and year (billing periods, reports). */
export const MonthPicker = makePicker("month");
MonthPicker.displayName = "MonthPicker";

/** Pick a year from a 12-year grid. */
export const YearPicker = makePicker("year");
YearPicker.displayName = "YearPicker";
