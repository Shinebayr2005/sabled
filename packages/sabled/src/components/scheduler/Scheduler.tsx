import "../../styles/base.css";
import "../business/styles.css";
import React from "react";
import { Button } from "../button";
export interface ScheduleEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  description?: React.ReactNode;
}
export interface SchedulerProps {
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
  date,
  onDateChange,
  events,
  onEventClick,
  locale = "en",
  className,
  emptyContent = "No events",
  labels,
}: SchedulerProps) {
  const fmt = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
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
    <section className={"sb sb-business " + (className ?? "")}>
      <div className="sb-business-row">
        <Button
          size="sm"
          aria-label={labels?.previous ?? "Previous day"}
          onClick={() => onDateChange(shift(-1))}
        >
          ‹
        </Button>
        <Button size="sm" onClick={() => onDateChange(new Date())}>
          {labels?.today ?? "Today"}
        </Button>
        <Button size="sm" aria-label={labels?.next ?? "Next day"} onClick={() => onDateChange(end)}>
          ›
        </Button>
      </div>
      <strong aria-live="polite">{start.toLocaleDateString(locale, { dateStyle: "full" })}</strong>
      <div className="sb-business sb-business-enter" key={+start}>
        {list.length === 0
          ? emptyContent
          : list.map((e) => (
              <article className="sb-business-card" key={e.id}>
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
