import { useState } from "react";
import * as S from "sabled";
import { Example, Section, PropTable } from "../../components/DocComponents";
export default function KanbanDocs() {
  const [cards, setCards] = useState([
    { id: "1", title: "Invoice", column: "todo" },
    { id: "2", title: "Review", column: "done" },
  ]);
  return (
    <>
      <Section title="Basic Usage">
        <Example
          className="w-full"
          playground="Kanban"
          code={
            'import { useState } from "react";\nimport * as S from "sabled";\nexport default function Demo() {\n  const [cards, setCards] = useState([\n    { id: "1", title: "Invoice", column: "todo" },\n    { id: "2", title: "Review", column: "done" },\n  ]);\n  return (\n    <S.Kanban\n      cards={cards}\n      columns={[\n        { key: "todo", title: "To do" },\n        { key: "done", title: "Done" },\n      ]}\n      onMove={(id, column) =>\n        setCards((rows) =>\n          rows.map((r) => (r.id === id ? { ...r, column } : r)),\n        )\n      }\n    />\n  );\n}\n'
          }
        >
          {() => (
            <S.Kanban
              cards={cards}
              columns={[
                { key: "todo", title: "To do" },
                { key: "done", title: "Done" },
              ]}
              onMove={(id, column) =>
                setCards((rows) => rows.map((r) => (r.id === id ? { ...r, column } : r)))
              }
            />
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Kanban" />
      </Section>
    </>
  );
}
