import { useState } from "react";
import * as S from "sabled";
import { Example, Section, PropTable } from "../../components/DocComponents";
export default function SchedulerDocs() {
  const [date, setDate] = useState(new Date());
  const start = new Date();
  start.setHours(10, 0, 0, 0);
  return (
    <>
      <Section title="Basic Usage">
        <Example
          className="w-full"
          playground="Scheduler"
          code={
            'import { useState } from "react";\nimport * as S from "sabled";\nexport default function Demo() {\n  const [date, setDate] = useState(new Date());\n  const start = new Date();\n  start.setHours(10, 0, 0, 0);\n  return (\n    <S.Scheduler\n      date={date}\n      onDateChange={setDate}\n      events={[\n        {\n          id: "1",\n          title: "Team review",\n          start,\n          end: new Date(+start + 3600000),\n        },\n      ]}\n      onEventClick={(e) => S.message.success(e.title)}\n    />\n  );\n}\n'
          }
        >
          {() => (
            <S.Scheduler
              date={date}
              onDateChange={setDate}
              events={[{ id: "1", title: "Team review", start, end: new Date(+start + 3600000) }]}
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
