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
import Calendar from "../date-picker/Calendar";
import { TimePanel } from "../time-picker/TimePanel";
import { pageLocale, useWords } from "../../utils/locale";

export interface DateTimePickerProps extends FieldBaseProps {
  classNames?: Partial<
    Record<
      | "wrapper"
      | "content"
      | "calendar"
      | "time"
      | "actions"
      | "confirm"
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
      | "calendar"
      | "time"
      | "actions"
      | "confirm"
      | "base"
      | "label"
      | "helper"
      | "trigger"
      | "panel",
      React.CSSProperties
    >
  >;

  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (value: Date | null) => void;
  withSeconds?: boolean;
  hour12?: boolean;
  minuteStep?: number;
  minValue?: Date;
  maxValue?: Date;
  isDateUnavailable?: (date: Date) => boolean;
  locale?: string;
  /**
   * How the date is written: a pattern such as "YYYY.MM.DD HH:mm",
   * or a function. Wins over `formatOptions`.
   */
  format?: DateFormat;
  formatOptions?: Intl.DateTimeFormatOptions;
  placeholder?: string;
  clearable?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Field name; posts the local date and time as "YYYY-MM-DDTHH:mm(:ss)". */
  name?: string;
  id?: string;
  className?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
const local = (d: Date, s: boolean) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}${s ? `:${pad(d.getSeconds())}` : ""}`;

/** Pick a date and a time in one popup (meetings, deadlines, schedules). */
const DateTimePicker = forwardRef<HTMLDivElement, DateTimePickerProps>(
  (
    {
      classNames,
      styles,
      value,
      defaultValue = null,
      onValueChange,
      withSeconds = false,
      hour12 = false,
      minuteStep = 1,
      minValue,
      maxValue,
      isDateUnavailable,
      locale = pageLocale(),
      format,
      formatOptions,
      placeholder = "Pick date and time",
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
    const fmt = dateFormatter(
      locale,
      formatOptions ?? {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        ...(withSeconds && { second: "2-digit" }),
        hour12,
      },
    );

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
          display={val && (format ? formatDate(val, format, locale) : fmt.format(val))}
          hasValue={!!val}
          placeholder={say(locale, placeholder)}
          clearLabel={say(locale, "Clear")}
          onClear={clearable ? () => commit(null) : undefined}
          name={name}
          formValue={val ? local(val, withSeconds) : undefined}
          panelLabel={say(locale, "Choose date and time")}
          classNames={classNames}
          styles={styles}
        >
          <div
            className={merge("flex max-sm:flex-col", classNames?.content)}
            style={styles?.content}
          >
            <div className={merge("p-3", classNames?.calendar)} style={styles?.calendar}>
              <Calendar
                value={val}
                onChange={(d) => {
                  const base = val ?? new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9, 0);
                  commit(
                    new Date(
                      d.getFullYear(),
                      d.getMonth(),
                      d.getDate(),
                      base.getHours(),
                      base.getMinutes(),
                      base.getSeconds(),
                    ),
                  );
                }}
                minValue={minValue}
                maxValue={maxValue}
                isDateUnavailable={isDateUnavailable}
                locale={locale}
              />
            </div>
            <div
              className={merge(
                "flex flex-col border-default-200 max-sm:border-t sm:border-s",
                classNames?.time,
              )}
              style={styles?.time}
            >
              <TimePanel
                value={
                  val
                    ? {
                        hours: val.getHours(),
                        minutes: val.getMinutes(),
                        seconds: val.getSeconds(),
                      }
                    : null
                }
                onChange={(t) => {
                  const d = val ?? new Date();
                  commit(
                    new Date(
                      d.getFullYear(),
                      d.getMonth(),
                      d.getDate(),
                      t.hours,
                      t.minutes,
                      t.seconds,
                    ),
                  );
                }}
                withSeconds={withSeconds}
                hour12={hour12}
                translate={(text) => say(locale, text)}
                minuteStep={minuteStep}
              />
              <div
                className={merge(
                  "mt-auto flex justify-end border-t border-default-200 p-2",
                  classNames?.actions,
                )}
                style={styles?.actions}
              >
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className={merge(
                    "sb rounded-md bg-primary px-3 py-1 text-sm font-medium text-primary-foreground hover:opacity-90",
                    classNames?.confirm,
                  )}
                  style={styles?.confirm}
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </PickerField>
      </div>
    );
  },
);
DateTimePicker.displayName = "DateTimePicker";
export default DateTimePicker;
