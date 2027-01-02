import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useRef, useState } from "react";
import { useResizeObserver } from "../../hooks/useObservers";
import { cx, merge } from "../../utils/cx";
import { say } from "../../utils/words";
import { dateFormatter } from "../../utils/date";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import { pageLocale, useWords } from "../../utils/locale";
import { useToday } from "../../hooks/useToday";

type Color = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

export interface CalendarEvent {
  key?: string;
  /** Day of the event (time ignored for placement). */
  date: Date;
  title: React.ReactNode;
  color?: Color;
}

/** Inner parts of EventCalendar that `classNames` can style. */
export type EventCalendarSlot = "base" | "header" | "grid" | "cell" | "event";

export interface EventCalendarProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onSelect" | "defaultValue" | "onChange"
> {
  events?: CalendarEvent[];
  /** Month shown (any day in it). */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** Selected day. */
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date) => void;
  onEventClick?: (event: CalendarEvent) => void;
  /** Events shown per day before "+N more". Default 3. */
  maxEvents?: number;
  /** Extra content inside each day cell. */
  renderCell?: (date: Date) => React.ReactNode;
  locale?: string;
  /** 0 = Sunday … 6 = Saturday. Default 1 (Monday). */
  firstDayOfWeek?: number;
  classNames?: Partial<Record<EventCalendarSlot, string>>;
  styles?: Partial<Record<EventCalendarSlot, React.CSSProperties>>;
}

const chip: Record<Color, string> = {
  default: "bg-default-100 text-default-800 before:bg-default-400",
  primary: "bg-primary/10 text-primary-800 before:bg-primary",
  secondary: "bg-secondary/10 text-secondary-800 before:bg-secondary",
  success: "bg-success/10 text-success-800 before:bg-success",
  warning: "bg-warning/15 text-warning-800 before:bg-warning",
  danger: "bg-danger/10 text-danger-800 before:bg-danger",
};
const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const same = (a?: Date | null, b?: Date | null) =>
  !!a && !!b && day(a).getTime() === day(b).getTime();
const keyOf = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/**
 * A full month view with events in each day (schedules, bookings, content
 * plans). The grid is keyboard navigable like the date Calendar.
 */
const EventCalendar = forwardRef<HTMLDivElement, EventCalendarProps>(
  (
    {
      events = [],
      month,
      defaultMonth,
      onMonthChange,
      value,
      defaultValue = null,
      onValueChange,
      onEventClick,
      maxEvents = 3,
      renderCell,
      locale = pageLocale(),
      firstDayOfWeek = 1,
      className,
      classNames,
      styles,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [today, serverToday] = useToday();
    const [shown, setShown] = useControllable(
      month && new Date(month.getFullYear(), month.getMonth(), 1),
      new Date((defaultMonth ?? today).getFullYear(), (defaultMonth ?? today).getMonth(), 1),
      onMonthChange,
    );
    const [sel, setSel] = useControllable(
      value,
      defaultValue,
      onValueChange as (d: Date | null) => void,
    );
    const [focus, setFocus] = useState(() =>
      sel && sel.getMonth() === shown.getMonth() ? day(sel) : shown,
    );
    // a page served in an earlier month opens on that month, then moves to the real one
    const served = useRef(today);
    useEffect(() => {
      const from = served.current;
      served.current = today;
      if (month || defaultMonth || same(from, today)) return;
      if (shown.getMonth() !== from.getMonth() || shown.getFullYear() !== from.getFullYear())
        return;
      const first = new Date(today.getFullYear(), today.getMonth(), 1);
      if (same(first, shown)) return;
      setShown(first);
      setFocus(first);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [+today]);
    const grid = useRef<HTMLTableElement>(null);
    const { ref: measure, width } = useResizeObserver<HTMLTableElement>();
    const gridRef = React.useCallback(
      (node: HTMLTableElement | null) => {
        grid.current = node;
        measure(node);
      },
      [measure],
    );
    const compact = width > 0 && width < 560;
    const moved = useRef(false);
    useEffect(() => {
      if (!moved.current) return;
      moved.current = false;
      grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    }, [focus]);

    const byDay = new Map<string, CalendarEvent[]>();
    events.forEach((e) => {
      const k = keyOf(e.date);
      const day = byDay.get(k);
      if (day) day.push(e);
      else byDay.set(k, [e]);
    });

    const first = shown;
    const lead = (first.getDay() - firstDayOfWeek + 7) % 7;
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - lead);
    const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const weeks = Math.ceil((lead + daysIn) / 7);
    const cells = Array.from(
      { length: weeks * 7 },
      (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i),
    );
    const title = dateFormatter(locale, { month: "long", year: "numeric" }).format(first);
    const selectedEvents =
      sel && sel.getMonth() === first.getMonth() && sel.getFullYear() === first.getFullYear()
        ? byDay.get(keyOf(sel))
        : undefined;
    const wdShort = dateFormatter(locale, { weekday: "short" });
    const wdLong = dateFormatter(locale, { weekday: "long" });
    const full = dateFormatter(locale, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    const moveTo = (d: Date, keyboard = true) => {
      moved.current = keyboard;
      setFocus(d);
      if (d.getMonth() !== shown.getMonth() || d.getFullYear() !== shown.getFullYear())
        setShown(new Date(d.getFullYear(), d.getMonth(), 1));
    };
    const shift = (n: number) => {
      const m = new Date(shown.getFullYear(), shown.getMonth() + n, 1);
      setShown(m);
      setFocus(m);
    };
    const nav =
      "sb-press sb-press-sm [--sb-touch-width:0px] inline-flex size-8 items-center justify-center rounded-lg text-default-600 hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus";

    return (
      <div
        ref={ref}
        data-compact={compact || undefined}
        data-sb-today={serverToday}
        className={merge(
          "sb sb-event-calendar flex min-w-0 flex-col gap-3 text-sm",
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <div
          className={merge("flex items-center gap-2", classNames?.header)}
          style={styles?.header}
        >
          <h2
            aria-live="polite"
            className={cx(
              "my-0 ms-0 me-auto font-semibold text-foreground",
              compact ? "text-sm" : "text-lg",
            )}
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={() => moveTo(today, false)}
            className="sb sb-press rounded-lg border border-default-200 px-3 py-1 text-sm font-medium text-foreground hover:bg-default-100 focus-visible:outline-2 focus-visible:outline-focus"
          >
            {say(locale, "Today")}
          </button>
          <button
            type="button"
            aria-label={say(locale, "Previous month")}
            onClick={() => shift(-1)}
            className={nav}
          >
            <Icon name="chevronLeft" size={16} className="rtl:rotate-180" />
          </button>
          <button
            type="button"
            aria-label={say(locale, "Next month")}
            onClick={() => shift(1)}
            className={nav}
          >
            <Icon name="chevronRight" size={16} className="rtl:rotate-180" />
          </button>
        </div>
        <table
          ref={gridRef}
          role="grid"
          aria-label={title}
          className={merge(
            "w-full table-fixed border-collapse overflow-hidden rounded-xl",
            classNames?.grid,
          )}
          style={styles?.grid}
        >
          <thead>
            <tr>
              {Array.from({ length: 7 }, (_, i) => {
                const d = new Date(2023, 0, 1 + ((firstDayOfWeek + i) % 7));
                return (
                  <th
                    key={i}
                    scope="col"
                    abbr={wdLong.format(d)}
                    className="pb-2 text-start text-xs font-medium text-default-600"
                  >
                    <span className="ps-2">{wdShort.format(d)}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: weeks }, (_, w) => (
              <tr key={w}>
                {cells.slice(w * 7, w * 7 + 7).map((d) => {
                  const inMonth = d.getMonth() === first.getMonth();
                  const evs = byDay.get(keyOf(d)) ?? [];
                  const isSel = same(d, sel);
                  const isToday = same(d, today);
                  return (
                    <td
                      key={keyOf(d)}
                      role="gridcell"
                      aria-selected={isSel}
                      tabIndex={same(d, focus) ? 0 : -1}
                      onClick={() => {
                        moveTo(d, false);
                        setSel(d);
                      }}
                      onKeyDown={(e) => {
                        const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
                        const m: Record<string, number> = {
                          ArrowLeft: rtl ? 1 : -1,
                          ArrowRight: rtl ? -1 : 1,
                          ArrowUp: -7,
                          ArrowDown: 7,
                        };
                        if (e.key in m)
                          moveTo(new Date(d.getFullYear(), d.getMonth(), d.getDate() + m[e.key]));
                        else if (e.key === "PageUp" || e.key === "PageDown")
                          moveTo(
                            new Date(
                              d.getFullYear(),
                              d.getMonth() + (e.key === "PageUp" ? -1 : 1),
                              d.getDate(),
                            ),
                          );
                        else if (e.key === "Enter" || e.key === " ") setSel(d);
                        else return;
                        e.preventDefault();
                      }}
                      className={merge(
                        cx(
                          "h-28 cursor-pointer border border-default-200 p-1 align-top outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
                          inMonth
                            ? "bg-content1 hover:bg-default-50"
                            : "bg-default-50 text-default-400",
                          isSel && "bg-primary/5",
                        ),
                        classNames?.cell,
                      )}
                      style={styles?.cell}
                    >
                      <span
                        className={cx(
                          "mb-1 inline-flex size-6 items-center justify-center rounded-full text-xs tabular-nums",
                          isToday
                            ? "bg-primary font-semibold text-primary-foreground"
                            : isSel
                              ? "font-semibold text-primary-700"
                              : inMonth
                                ? "text-foreground"
                                : "text-default-500",
                        )}
                      >
                        <span aria-hidden>{d.getDate()}</span>
                        <span className="sr-only">{full.format(d)}</span>
                      </span>
                      {compact ? (
                        <span className="flex justify-center gap-0.5">
                          {evs.slice(0, Math.min(3, maxEvents)).map((event, i) => (
                            <span
                              key={event.key ?? i}
                              aria-hidden
                              className={cx(
                                "size-1.5 overflow-hidden rounded-full before:block before:size-full",
                                chip[event.color ?? "primary"],
                              )}
                            />
                          ))}
                          {evs.length > 0 && (
                            <span className="sr-only">
                              {evs.length} {say(locale, evs.length === 1 ? "event" : "events")}
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="flex flex-col gap-0.5">
                          {evs.slice(0, maxEvents).map((ev, i) => {
                            const cls = merge(
                              cx(
                                "relative block w-full truncate rounded-md py-0.5 ps-2.5 pe-1 text-start text-xs font-medium before:absolute before:inset-y-1 before:start-1 before:w-0.5 before:rounded-full",
                                chip[ev.color ?? "primary"],
                              ),
                              classNames?.event,
                            );
                            return onEventClick ? (
                              <button
                                key={ev.key ?? i}
                                type="button"
                                tabIndex={-1}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onEventClick(ev);
                                }}
                                style={styles?.event}
                                className={cx(cls, "hover:brightness-95")}
                              >
                                {ev.title}
                              </button>
                            ) : (
                              <span key={ev.key ?? i} className={cls} style={styles?.event}>
                                {ev.title}
                              </span>
                            );
                          })}
                          {evs.length > maxEvents && (
                            <span className="ps-1 text-xs font-medium text-default-600">
                              {say(locale, "+{1} more", evs.length - maxEvents)}
                            </span>
                          )}
                        </span>
                      )}
                      {renderCell?.(d)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {compact && sel && selectedEvents && (
          <div aria-live="polite" className="flex min-w-0 flex-col gap-1.5">
            <strong className="text-xs font-medium text-default-600">{full.format(sel)}</strong>
            {selectedEvents.map((ev, i) => {
              const cls = merge(
                cx(
                  "relative w-full rounded-lg px-3 py-2 text-start text-sm font-medium [overflow-wrap:anywhere] before:absolute before:inset-y-2 before:start-1 before:w-0.5 before:rounded-full",
                  chip[ev.color ?? "primary"],
                ),
                classNames?.event,
              );
              return onEventClick ? (
                <button
                  type="button"
                  key={ev.key ?? i}
                  className={cls}
                  style={styles?.event}
                  onClick={() => onEventClick(ev)}
                >
                  {ev.title}
                </button>
              ) : (
                <div key={ev.key ?? i} className={cls} style={styles?.event}>
                  {ev.title}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  },
);
EventCalendar.displayName = "EventCalendar";
export default EventCalendar;
