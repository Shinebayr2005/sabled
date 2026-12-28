import { cx, merge } from "../../utils/cx";
import { say } from "../../utils/words";
import { dateFormatter } from "../../utils/date";
import "../../styles/base.css";
import "../business/styles.css";
import React from "react";
import { Button } from "../button";
import { pageLocale, useWords } from "../../utils/locale";
export interface ScheduleEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  description?: React.ReactNode;
}
export interface SchedulerProps {
  classNames?: Partial<Record<"base" | "header" | "grid" | "event", string>>;
  styles?: Partial<Record<"base" | "header" | "grid" | "event", React.CSSProperties>>;

  date: Date;
  onDateChange: (date: Date) => void;
  events: readonly ScheduleEvent[];
  onEventClick?: (event: ScheduleEvent) => void;
  locale?: string;
  emptyContent?: React.ReactNode;
  className?: string;
  labels?: Partial<Record<"today" | "previous" | "next", string>>;
}
export function Scheduler({
  classNames,
  styles,
  date,
  onDateChange,
  events,
  onEventClick,
  locale = pageLocale() ?? "en",
  className,
  emptyContent = "No events",
  labels,
}: SchedulerProps) {
  useWords();
  const fmt = dateFormatter(locale, { hour: "2-digit", minute: "2-digit" });
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  function shift(n: number) {
    const day = new Date(start);
    day.setDate(day.getDate() + n);
    return day;
  }
  const end = shift(1);
  const list = events
    .filter((e) => e.start < end && e.end > start && e.end > e.start)
    .sort((a, b) => +a.start - +b.start);
  return (
    <section
      className={merge(cx("sb sb-business " + (className ?? "")), classNames?.base)}
      style={styles?.base}
    >
      <div className={cx("sb-business-row", classNames?.header)} style={styles?.header}>
        <Button
          size="sm"
          aria-label={labels?.previous ?? say(locale, "Previous day")}
          onClick={() => onDateChange(shift(-1))}
        >
          ‹
        </Button>
        <Button size="sm" onClick={() => onDateChange(new Date())}>
          {labels?.today ?? say(locale, "Today")}
        </Button>
        <Button
          size="sm"
          aria-label={labels?.next ?? say(locale, "Next day")}
          onClick={() => onDateChange(end)}
        >
          ›
        </Button>
      </div>
      <strong aria-live="polite">
        {dateFormatter(locale, { dateStyle: "full" }).format(start)}
      </strong>
      <div
        className={cx("sb-business sb-business-enter", classNames?.grid)}
        style={styles?.grid}
        key={+start}
      >
        {list.length === 0
          ? typeof emptyContent === "string"
            ? say(locale, emptyContent)
            : emptyContent
          : list.map((e) => (
              <article
                className={cx("sb-business-card", classNames?.event)}
                style={styles?.event}
                key={e.id}
              >
                <small>
                  {e.start < start ? "…" : fmt.format(e.start)} –{" "}
                  {e.end > end ? "…" : fmt.format(e.end)}
                </small>
                {onEventClick ? (
                  <Button variant="flat" onClick={() => onEventClick(e)}>
                    {e.title}
                  </Button>
                ) : (
                  <strong>{e.title}</strong>
                )}
                {e.description}
              </article>
            ))}
      </div>
    </section>
  );
}
