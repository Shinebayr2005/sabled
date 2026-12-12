import { useState } from "react";
import { Highlight, Input } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const rows = [
  "Ulaanbaatar office",
  "Darkhan warehouse",
  "Erdenet store",
  "Ulaanbaatar airport kiosk",
  "Khovd partner",
];

const HighlightDocs = () => {
  const [q, setQ] = useState("ulaan");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Нэг буюу хэд хэдэн үгийн таарц бүрийг том жижиг үсэг, өргөлт үл хамааран тэмдэглэнэ.
              </>
            }
          >
            Marks every match of one or more terms, ignoring case and accents.
          </Tx>
        </p>
        <Example
          playground="Highlight"
          code={`<Highlight highlight={query}>{row.name}</Highlight>`}
        >
          {(previewProps) => (
            <>
              <div className="flex w-full max-w-sm flex-col gap-3">
                <Input label="Search" value={q} onValueChange={setQ} />
                <ul className="m-0 list-none space-y-1 p-0 text-sm">
                  {rows
                    .filter((r) => r.toLowerCase().includes(q.toLowerCase()))
                    .map((r) => (
                      <li key={r} className="rounded-lg px-2 py-1.5 hover:bg-default-100">
                        <Highlight highlight={q} {...previewProps}>
                          {r}
                        </Highlight>
                      </li>
                    ))}
                </ul>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="Several terms and colours">
        <Example
          code={`<Highlight highlight={["react", "tailwind"]} color="primary">…</Highlight>`}
        >
          <p className="max-w-md text-sm">
            <Highlight highlight={["react", "tailwind"]} color="primary">
              sabled is a React library styled with Tailwind, but you don't need Tailwind in your
              app.
            </Highlight>
          </p>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Highlight" />
      </Section>
    </div>
  );
};

export default HighlightDocs;
