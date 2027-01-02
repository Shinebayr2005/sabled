import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { say } from "../../utils/words";
import { dateFormatter } from "../../utils/date";
import { isMongolian } from "../../utils/isMongolian";
import { useControllable } from "../../hooks/useControllable";
import { pageLocale, useWords } from "../../utils/locale";
import { useToday } from "../../hooks/useToday";

/* ---------- date helpers (local dates, time ignored) ---------- */

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => {
  const first = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), last));
};
export const sameDay = (a?: Date | null, b?: Date | null) =>
  !!a &&
  !!b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();
const sameMonth = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

/**
 * Column headers: the short name cut to two letters (Su Mo Tu), unless that
 * makes days alike, as in Arabic where every name starts with "ال"; then the
 * narrow name, then the whole short one.
 */
const weekdayHeaders = (locale: string | undefined, days: Date[]) => {
  const short = days.map((d) => dateFormatter(locale, { weekday: "short" }).format(d));
  const narrow = days.map((d) => dateFormatter(locale, { weekday: "narrow" }).format(d));
  const cut = short.map((n) => n.slice(0, 2));
  const distinct = (names: string[]) => new Set(names).size === names.length;
  return distinct(cut) ? cut : distinct(narrow) ? narrow : short;
};

/** First day of the week for a locale (0 = Sunday), where the browser knows it. */
const weekStartOf = (locale?: string): number => {
  try {
    const loc = new Intl.Locale(locale ?? navigator.language) as Intl.Locale & {
      weekInfo?: { firstDay: number };
      getWeekInfo?: () => { firstDay: number };
    };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    return info ? info.firstDay % 7 : 0;
  } catch {
    return 0;
  }
};

export interface CalendarProps {
  classNames?: Partial<
    Record<
      | "base"
      | "header"
      | "navigation"
      | "title"
      | "toggle"
      | "icon"
      | "months"
      | "month"
      | "table"
      | "weekday"
      | "cell"
      | "day"
      | "indicator",
      string
    >
  >;
  styles?: Partial<
    Record<
      | "base"
      | "header"
      | "navigation"
      | "title"
      | "toggle"
      | "icon"
      | "months"
      | "month"
      | "table"
      | "weekday"
      | "cell"
      | "day"
      | "indicator",
      React.CSSProperties
    >
  >;

  /** Controlled selected date; `null` is none. */
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date) => void;
  /** Same as `onChange`; matches the other form components. */
  onValueChange?: (date: Date) => void;
  /** Earliest date that can be picked. */
  minValue?: Date;
  /** Latest date that can be picked. */
  maxValue?: Date;
  /** Return true for dates that can't be picked, e.g. weekends or booked days. */
  isDateUnavailable?: (date: Date) => boolean;
  /** Locale for month and weekday names (defaults to the browser's). */
  locale?: string;
  /** 0 = Sunday … 6 = Saturday. Defaults to the locale's. */
  firstDayOfWeek?: number;
  /** Month shown first when there is no value (defaults to today's). */
  defaultMonth?: Date;
  /** Move focus to the selected (or today's) date when shown. */
  autoFocus?: boolean;
  disabled?: boolean;
  "aria-label"?: string;
  className?: string;
  /** Range mode (used by DateRangePicker): days from start to end show as selected. */
  range?: { start: Date | null; end: Date | null };
  /** Called with the day under the pointer (or focus), for range previews. */
  onDayHover?: (date: Date | null) => void;
}

const Arrow = ({ dir }: { dir: "prev" | "next" }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
    <path
      d={dir === "prev" ? "M10 4L6 8l4 4" : "M6 4l4 4-4 4"}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** A month grid for picking a date, fully keyboard operable. */
const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(
  {
    classNames,
    styles,
    value,
    defaultValue = null,
    onChange: onChangeOwn,
    onValueChange,
    minValue,
    maxValue,
    isDateUnavailable,
    locale = pageLocale(),
    firstDayOfWeek,
    defaultMonth,
    autoFocus = false,
    disabled: isDisabled = false,
    "aria-label": ariaLabel,
    className,
    range,
    onDayHover,
  },
  ref,
) {
  useWords();
  const onChange =
    onValueChange && onValueChange !== onChangeOwn
      ? (d: Date) => {
          onChangeOwn?.(d);
          onValueChange(d);
        }
      : onChangeOwn;
  const [selected, setSelected] = useControllable<Date | null>(
    value,
    defaultValue,
    onChange as (d: Date | null) => void,
  );
  const [today, serverToday] = useToday();
  const [focused, setFocused] = useState(() =>
    startOfDay(range?.start ?? selected ?? defaultMonth ?? today),
  );
  // a page served on an earlier day opens on that day, then moves to the real one
  const [prevToday, setPrevToday] = useState(today);
  if (!sameDay(today, prevToday)) {
    setPrevToday(today);
    if (!range?.start && !selected && !defaultMonth && sameDay(focused, prevToday))
      setFocused(today);
  }
  const gridRef = useRef<HTMLTableElement>(null);
  // "days" is the month grid; the title opens a month, then a year chooser
  const [view, setView] = useState<"days" | "months" | "years">("days");
  const moveFocus = useRef(autoFocus);
  const weekStart = firstDayOfWeek ?? weekStartOf(locale);

  // show the month of a value set from outside
  const [prevSelected, setPrevSelected] = useState(selected);
  if (selected !== prevSelected) {
    setPrevSelected(selected);
    if (selected && !sameMonth(selected, focused)) setFocused(startOfDay(selected));
  }

  const min = minValue && startOfDay(minValue);
  const max = maxValue && startOfDay(maxValue);
  const unavailable = (d: Date) =>
    (!!min && d < min) || (!!max && d > max) || !!isDateUnavailable?.(d);
  const clamp = (d: Date) => (min && d < min ? min : max && d > max ? max : d);

  // after keyboard moves, put focus on the newly focused day
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
  }, [focused]);

  const go = (d: Date, focus = true) => {
    moveFocus.current = focus;
    setFocused(clamp(d));
  };

  const pick = (d: Date) => {
    if (isDisabled || unavailable(d)) return;
    setFocused(d);
    if (range) onChange?.(d);
    else if (!sameDay(d, selected)) setSelected(d);
  };
  // range: order the ends so a backwards drag still reads start → end
  const [lo, hi] =
    range?.start && range.end && range.end < range.start
      ? [range.end, range.start]
      : [range?.start ?? null, range?.end ?? null];
  const place = (d: Date): "start" | "end" | "middle" | null => {
    if (!range) return null;
    if (sameDay(d, lo)) return "start";
    if (sameDay(d, hi)) return "end";
    return lo && hi && d > lo && d < hi ? "middle" : null;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const d = focused;
    const dow = (d.getDay() - weekStart + 7) % 7;
    // right-to-left weeks run leftward, so ← is the next day
    const ahead = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
    const next =
      e.key === "ArrowLeft"
        ? addDays(d, -ahead)
        : e.key === "ArrowRight"
          ? addDays(d, ahead)
          : e.key === "ArrowUp"
            ? addDays(d, -7)
            : e.key === "ArrowDown"
              ? addDays(d, 7)
              : e.key === "Home"
                ? addDays(d, -dow)
                : e.key === "End"
                  ? addDays(d, 6 - dow)
                  : e.key === "PageUp"
                    ? addMonths(d, e.shiftKey ? -12 : -1)
                    : e.key === "PageDown"
                      ? addMonths(d, e.shiftKey ? 12 : 1)
                      : undefined;
    if (next) {
      e.preventDefault();
      go(next);
    }
  };

  // weeks of the focused month; days of other months are blank cells
  const first = new Date(focused.getFullYear(), focused.getMonth(), 1);
  const lead = (first.getDay() - weekStart + 7) % 7;
  const daysInMonth = new Date(focused.getFullYear(), focused.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1),
    ),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  const monthLabel = dateFormatter(locale, {
    // "арван хоёрдугаар сар" doesn't fit the title, and "12-р сар" is how it's written
    month: isMongolian(locale) ? "short" : "long",
    year: "numeric",
  }).format(focused);
  const dayLabel = dateFormatter(locale, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const monthShort = dateFormatter(locale, { month: "short" });
  const yearsFrom = focused.getFullYear() - (focused.getFullYear() % 12);
  const weekdayLong = dateFormatter(locale, { weekday: "long" });
  // any week will do for the header names: start from a known Sunday
  const header = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + ((weekStart + i) % 7)));
  const weekdayNames = weekdayHeaders(locale, header);

  const prevMonth = addMonths(first, -1);
  const nextMonth = addMonths(first, 1);
  const prevDisabled =
    isDisabled || (!!min && new Date(first.getFullYear(), first.getMonth(), 0) < min);
  const nextDisabled = isDisabled || (!!max && nextMonth > max);

  const navButton =
    "sb sb-press sb-press-sm inline-flex size-8 items-center justify-center rounded-lg text-default-600 transition-colors hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-40";

  return (
    <div
      ref={ref}
      // arrow keys belong to the grid: NVDA and JAWS keep them for reading otherwise
      role="application"
      data-sb-today={serverToday}
      aria-label={ariaLabel ?? monthLabel}
      className={merge(
        "sb inline-flex w-[17.5rem] flex-col gap-2 text-small",
        className,
        classNames?.base,
      )}
      style={styles?.base}
    >
      <div
        className={merge("flex items-center justify-between", classNames?.header)}
        style={styles?.header}
      >
        <button
          type="button"
          aria-label={
            view === "days"
              ? say(locale, "Previous month")
              : view === "months"
                ? say(locale, "Previous year")
                : say(locale, "Previous years")
          }
          disabled={view === "days" ? prevDisabled : isDisabled}
          onClick={() =>
            view === "days"
              ? go(prevMonth, false)
              : go(addMonths(focused, view === "months" ? -12 : -144), false)
          }
          className={merge(cx(navButton), classNames?.navigation)}
          style={styles?.navigation}
        >
          <Arrow dir="prev" />
        </button>
        <h2
          aria-live="polite"
          className={merge("m-0 text-small font-semibold text-foreground", classNames?.title)}
          style={styles?.title}
        >
          <button
            type="button"
            disabled={isDisabled}
            aria-label={
              view === "days"
                ? `${monthLabel}, ${say(locale, "choose month and year")}`
                : view === "months"
                  ? `${focused.getFullYear()}, ${say(locale, "choose year")}`
                  : say(locale, "Back to days")
            }
            onClick={() =>
              setView(view === "days" ? "months" : view === "months" ? "years" : "days")
            }
            className={merge(
              "sb sb-press inline-flex h-8 items-center gap-1 rounded-lg px-2 transition-colors hover:bg-default-100 focus-visible:outline-2 focus-visible:outline-focus",
              classNames?.toggle,
            )}
            style={styles?.toggle}
          >
            {view === "days"
              ? monthLabel
              : view === "months"
                ? focused.getFullYear()
                : `${yearsFrom} – ${yearsFrom + 11}`}
            <svg
              viewBox="0 0 16 16"
              width="12"
              height="12"
              fill="none"
              aria-hidden
              className={merge(
                cx(
                  "text-default-500 transition-transform duration-200",
                  view !== "days" && "rotate-180",
                ),
                classNames?.icon,
              )}
              style={styles?.icon}
            >
              <path
                d="M4 6l4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </h2>
        <button
          type="button"
          aria-label={say(
            locale,
            view === "days" ? "Next month" : view === "months" ? "Next year" : "Next years",
          )}
          disabled={view === "days" ? nextDisabled : isDisabled}
          onClick={() =>
            view === "days"
              ? go(nextMonth, false)
              : go(addMonths(focused, view === "months" ? 12 : 144), false)
          }
          className={merge(cx(navButton), classNames?.navigation)}
          style={styles?.navigation}
        >
          <Arrow dir="next" />
        </button>
      </div>
      {view !== "days" && (
        <div
          key={view + (view === "months" ? focused.getFullYear() : yearsFrom)}
          role="group"
          aria-label={say(locale, view === "months" ? "Months" : "Years")}
          className={merge("sb-pop-in grid grid-cols-3 gap-1 py-1", classNames?.months)}
          style={styles?.months}
        >
          {(view === "months"
            ? Array.from({ length: 12 }, (_, m) => new Date(focused.getFullYear(), m, 1))
            : Array.from({ length: 12 }, (_, k) => new Date(yearsFrom + k, focused.getMonth(), 1))
          ).map((d) => {
            const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0);
            const off =
              (!!min && (view === "months" ? lastDay : new Date(d.getFullYear(), 11, 31)) < min) ||
              (!!max && (view === "months" ? d : new Date(d.getFullYear(), 0, 1)) > max);
            const current =
              view === "months"
                ? d.getMonth() === focused.getMonth()
                : d.getFullYear() === focused.getFullYear();
            const isNow =
              view === "months"
                ? d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth()
                : d.getFullYear() === today.getFullYear();
            return (
              <button
                key={d.getTime()}
                type="button"
                disabled={off}
                aria-pressed={current}
                onClick={() => {
                  const day = Math.min(
                    focused.getDate(),
                    new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(),
                  );
                  go(new Date(d.getFullYear(), d.getMonth(), day), false);
                  setView(view === "years" ? "months" : "days");
                }}
                className={merge(
                  cx(
                    "sb sb-press h-11 rounded-lg text-small transition-colors focus-visible:outline-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-40",
                    current
                      ? "bg-primary font-semibold text-primary-foreground"
                      : isNow
                        ? "font-semibold text-primary-700 hover:bg-default-100"
                        : "text-foreground hover:bg-default-100",
                  ),
                  classNames?.month,
                )}
                style={styles?.month}
              >
                {view === "months" ? monthShort.format(d) : d.getFullYear()}
              </button>
            );
          })}
        </div>
      )}
      {view === "days" && (
        <table
          key={`${focused.getFullYear()}-${focused.getMonth()}`}
          ref={gridRef}
          role="grid"
          aria-label={monthLabel}
          className={merge("sb-fade-in w-full border-collapse", classNames?.table)}
          style={styles?.table}
        >
          <thead>
            <tr>
              {header.map((d, i) => (
                <th
                  key={d.getDay()}
                  scope="col"
                  abbr={weekdayLong.format(d)}
                  className={merge(
                    "pb-1 text-center text-tiny font-medium text-default-500",
                    classNames?.weekday,
                  )}
                  style={styles?.weekday}
                >
                  {weekdayNames[i]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, w) => (
              <tr key={w}>
                {week.map((d, i) => {
                  if (!d) return <td key={i} role="gridcell" />;
                  const where = place(d);
                  const isSelected = range
                    ? where === "start" || where === "end"
                    : sameDay(d, selected);
                  const inside = where === "middle";
                  const isToday = sameDay(d, today);
                  const off = isDisabled || unavailable(d);
                  return (
                    <td
                      key={i}
                      role="gridcell"
                      aria-selected={isSelected || inside || undefined}
                      className={merge(
                        cx(
                          "p-0.5 text-center",
                          range &&
                            (inside || (lo && hi && !sameDay(lo, hi) && isSelected)) &&
                            "bg-primary/10",
                          where === "start" && hi && !sameDay(lo, hi) && "rounded-s-lg",
                          where === "end" && lo && !sameDay(lo, hi) && "rounded-e-lg",
                        ),
                        classNames?.cell,
                      )}
                      style={styles?.cell}
                    >
                      <button
                        type="button"
                        tabIndex={sameDay(d, focused) ? 0 : -1}
                        data-autofocus={sameDay(d, focused) || undefined}
                        aria-label={dayLabel.format(d)}
                        aria-current={isToday ? "date" : undefined}
                        aria-disabled={off || undefined}
                        onClick={() => pick(d)}
                        onKeyDown={onKeyDown}
                        onFocus={() => {
                          if (!sameDay(d, focused)) setFocused(d);
                          onDayHover?.(d);
                        }}
                        onMouseEnter={onDayHover ? () => onDayHover(d) : undefined}
                        className={merge(
                          cx(
                            "sb sb-press relative inline-flex size-9 items-center justify-center rounded-lg tabular-nums outline-none transition-colors",
                            "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1",
                            isSelected
                              ? "bg-primary font-semibold text-primary-foreground"
                              : off
                                ? "cursor-not-allowed text-default-300 line-through"
                                : inside
                                  ? "text-primary-700 hover:bg-primary/15"
                                  : "text-foreground hover:bg-default-100",
                            isToday && !isSelected && "font-semibold text-primary-700",
                          ),
                          classNames?.day,
                        )}
                        style={styles?.day}
                      >
                        {d.getDate()}
                        {isToday && (
                          <span
                            aria-hidden
                            className={merge(
                              cx(
                                "absolute bottom-1 size-1 rounded-full",
                                isSelected ? "bg-primary-foreground" : "bg-primary",
                              ),
                              classNames?.indicator,
                            )}
                            style={styles?.indicator}
                          />
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
});

Calendar.displayName = "Calendar";

export default Calendar;
