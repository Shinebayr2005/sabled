import { useState } from "react";
import { EventCalendar, type CalendarEvent } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const now = new Date();
const d = (day: number) => new Date(now.getFullYear(), now.getMonth(), day);
const events: CalendarEvent[] = [
  { date: d(2), title: "Sprint planning" },
  { date: d(4), title: "Design review", color: "secondary" },
  { date: d(9), title: "Release 1.0", color: "success" },
  { date: d(9), title: "Blog post", color: "warning" },
  { date: d(9), title: "Changelog" },
  { date: d(9), title: "Tweet" },
  { date: d(15), title: "Offsite", color: "danger" },
  { date: d(22), title: "Retro", color: "default" },
];

const EventCalendarDocs = () => {
  const [picked, setPicked] = useState<string>("—");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Нарийн дэлгэц дээр өдрөө сонгож бүх үйл явдлыг харна. Сум товч өдрүүд хооронд, Page
                Up / Page Down сарыг сольж, Enter сонгоно.
              </>
            }
          >
            Pick a day to see all its events on narrow screens. Arrow keys move between days, Page
            Up / Page Down change the month, Enter selects.
          </Tx>
        </p>
        <Example
          playground="EventCalendar"
          className="w-full"
          code={`<EventCalendar defaultValue={events[2].date} events={events} onEventClick={(e) => …} onValueChange={(day) => …} />`}
        >
          {(previewProps) => (
            <>
              <div className="flex w-full flex-col gap-2">
                <EventCalendar
                  defaultValue={d(9)}
                  events={events}
                  onEventClick={(e) => setPicked(`event: ${e.title}`)}
                  onValueChange={(day) => setPicked(day.toDateString())}
                  {...previewProps}
                />
                <span className="text-sm text-ink-muted">Last action: {picked}</span>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="EventCalendar" />
      </Section>
    </div>
  );
};

export default EventCalendarDocs;
