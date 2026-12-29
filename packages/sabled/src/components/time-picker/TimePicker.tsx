import "../../styles/base.css";
import "../field-base/styles.css";
import "../picker-base/styles.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { stepOf } from "../../utils/finite";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import { useFieldError } from "../form/context";
import { PickerField } from "../../utils/picker";
import type { FieldBaseProps } from "../../utils/field";
import { TimePanel, formatTime, parseTime, timeString, type TimeValue } from "./TimePanel";
import { t as word, useWords } from "../../utils/locale";

export interface TimePickerProps extends FieldBaseProps {
  classNames?: Partial<
    Record<
      "wrapper" | "content" | "action" | "base" | "label" | "helper" | "trigger" | "panel",
      string
    >
  >;
  styles?: Partial<
    Record<
      "wrapper" | "content" | "action" | "base" | "label" | "helper" | "trigger" | "panel",
      React.CSSProperties
    >
  >;

  /** "HH:mm" or "HH:mm:ss" (24-hour), or null. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  withSeconds?: boolean;
  /** Show a 12-hour clock with AM/PM (the value stays 24-hour). */
  hour12?: boolean;
  /** Minute step, e.g. 5 or 15. */
  minuteStep?: number;
  /** Earliest time, "HH:mm". */
  minTime?: string;
  /** Latest time, "HH:mm". */
  maxTime?: string;
  placeholder?: string;
  clearable?: boolean;
  /** Show a "Now" button. Default true. */
  showNow?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  name?: string;
  id?: string;
  className?: string;
}

const secs = (t: TimeValue) => t.hours * 3600 + t.minutes * 60 + t.seconds;

/** Pick a time of day from hour and minute columns. */
const TimePicker = forwardRef<HTMLDivElement, TimePickerProps>(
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
      minTime,
      maxTime,
      placeholder = withSeconds ? "--:--:--" : "--:--",
      clearable = true,
      showNow = true,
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
    const t = parseTime(val);
    const lo = parseTime(minTime);
    const hi = parseTime(maxTime);
    const unavailable = (x: TimeValue) =>
      (!!lo && secs(x) < secs(lo)) || (!!hi && secs(x) > secs(hi));
    const commit = (x: TimeValue | null) => {
      form.clear();
      setVal(x ? timeString(x, withSeconds) : null);
    };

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
          icon={<Icon name="clock" size={16} />}
          display={t ? formatTime(t, withSeconds, hour12) : null}
          hasValue={!!t}
          placeholder={placeholder}
          onClear={clearable ? () => commit(null) : undefined}
          name={name}
          formValue={val ?? undefined}
          panelLabel={word("Choose time")}
          classNames={classNames}
          styles={styles}
        >
          <TimePanel
            value={t}
            onChange={(x) => commit(unavailable(x) ? (lo && secs(x) < secs(lo) ? lo : hi) : x)}
            withSeconds={withSeconds}
            hour12={hour12}
            minuteStep={minuteStep}
            isTimeUnavailable={unavailable}
          />
          <div
            className={merge(
              "flex items-center justify-between gap-2 border-t border-default-200 p-2",
              classNames?.content,
            )}
            style={styles?.content}
          >
            {showNow ? (
              <button
                type="button"
                onClick={() => {
                  const d = new Date();
                  const step = Math.ceil(stepOf(minuteStep));
                  const m = Math.floor(d.getMinutes() / step) * step;
                  commit({
                    hours: d.getHours(),
                    minutes: m,
                    seconds: withSeconds ? d.getSeconds() : 0,
                  });
                }}
                className={merge(
                  "transition-colors sb rounded-md px-2 py-1 text-sm font-medium text-primary-600 hover:bg-primary/10",
                  classNames?.action,
                )}
                style={styles?.action}
              >
                {word("Now")}
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className={merge(
                "transition-colors sb rounded-md bg-primary px-3 py-1 text-sm font-medium text-primary-foreground hover:opacity-90",
                classNames?.action,
              )}
              style={styles?.action}
            >
              OK
            </button>
          </div>
        </PickerField>
      </div>
    );
  },
);
TimePicker.displayName = "TimePicker";
export default TimePicker;
