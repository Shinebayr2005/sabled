import { useState } from "react";
import * as S from "sabled";
import { Example, Section, PropTable } from "../../components/DocComponents";

// a fixed day: a server and a browser can disagree about today
const events = [
  {
    id: "1",
    title: "Team review",
    start: new Date(2026, 2, 12, 10),
    end: new Date(2026, 2, 12, 11),
  },
];

export default function SchedulerDocs() {
  const [date, setDate] = useState(new Date(2026, 2, 12));
  return (
    <>
      <Section title="Basic Usage">
        <Example
          className="w-full"
          playground="Scheduler"
          code={`import { useState } from "react";
import * as S from "sabled";

const events = [
  {
    id: "1",
    title: "Team review",
    start: new Date(2026, 2, 12, 10),
    end: new Date(2026, 2, 12, 11),
  },
];

export default function Demo() {
  const [date, setDate] = useState(new Date(2026, 2, 12));
  return (
    <S.Scheduler
      date={date}
      onDateChange={setDate}
      events={events}
      onEventClick={(e) => S.message.success(e.title)}
    />
  );
}
`}
        >
          {() => (
            <S.Scheduler
              date={date}
              onDateChange={setDate}
              events={events}
              onEventClick={(e) => S.message.success(e.title)}
            />
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Scheduler" />
      </Section>
    </>
  );
}
