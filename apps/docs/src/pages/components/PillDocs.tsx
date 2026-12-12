import { useState } from "react";
import { Button, Pill, PillGroup } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const all = ["React", "Tailwind", "TypeScript", "Vite", "a11y"];

const PillDocs = () => {
  const [tags, setTags] = useState(all);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx mn={<>Идэвхтэй шүүлтүүр гэх мэт авсаархан утгууд. Chip-ээс жижиг, энгийн.</>}>
            Compact values such as active filters. Smaller and simpler than Chip.
          </Tx>
        </p>
        <Example
          playground="Pill"
          code={`<PillGroup>\n  {tags.map((t) => <Pill key={t} onRemove={() => remove(t)}>{t}</Pill>)}\n</PillGroup>`}
        >
          {(previewProps) => (
            <>
              <div className="flex flex-col gap-3">
                <PillGroup>
                  {tags.map((t) => (
                    <Pill
                      key={t}
                      onRemove={() => setTags((x) => x.filter((y) => y !== t))}
                      {...previewProps}
                    >
                      {t}
                    </Pill>
                  ))}
                </PillGroup>
                {tags.length < all.length && (
                  <Button
                    size="sm"
                    variant="flat"
                    onClick={() => setTags(all)}
                    className="self-start"
                  >
                    Reset
                  </Button>
                )}
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="Colours and sizes">
        <Example code={`<Pill color="success" size="lg">Paid</Pill>`}>
          <PillGroup>
            <Pill size="sm">Draft</Pill>
            <Pill color="primary">New</Pill>
            <Pill color="success" size="lg">
              Paid
            </Pill>
            <Pill color="warning">Due soon</Pill>
            <Pill color="danger">Overdue</Pill>
            <Pill color="secondary" disabled>
              Archived
            </Pill>
          </PillGroup>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Pill" />
        <PropTable of="PillGroup" />
      </Section>
    </div>
  );
};

export default PillDocs;
