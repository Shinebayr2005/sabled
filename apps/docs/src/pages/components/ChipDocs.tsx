import { useState } from "react";
import { Avatar, Button, Chip } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const colors = ["default", "primary", "secondary", "success", "warning", "danger"] as const;

const Filters = () => {
  const [tags, setTags] = useState(["React", "TypeScript", "Design systems", "Accessibility"]);
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((t) => (
        <Chip
          key={t}
          onClose={() => setTags((all) => all.filter((x) => x !== t))}
          closeLabel={`Remove ${t}`}
        >
          {t}
        </Chip>
      ))}
      {tags.length === 0 && (
        <Button
          size="sm"
          variant="ghost"
          color="primary"
          type="button"
          className="text-sm font-medium text-accent-ink underline-offset-4 hover:underline"
          onClick={() => setTags(["React", "TypeScript", "Design systems", "Accessibility"])}
        >
          Reset filters
        </Button>
      )}
    </div>
  );
};

const ChipDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Chip"
        component={Chip as never}
        include={["variant", "color", "size", "radius", "disabled"]}
        children="Chip"
      />
    </Section>

    <Section title="Basic Usage">
      <Example className="flex flex-wrap gap-2" code={`<Chip>Draft</Chip>`}>
        <Chip>Draft</Chip>
      </Example>
    </Section>

    <Section title="Colors">
      <Example
        className="flex flex-wrap gap-2"
        code={`<Chip color="default">Default</Chip>
<Chip color="primary">Primary</Chip>
<Chip color="secondary">Secondary</Chip>
<Chip color="success">Success</Chip>
<Chip color="warning">Warning</Chip>
<Chip color="danger">Danger</Chip>`}
      >
        {colors.map((c) => (
          <Chip key={c} color={c} className="capitalize">
            {c}
          </Chip>
        ))}
      </Example>
    </Section>

    <Section title="Variants">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code className="prose-code">flat</code> нь анхдагч бөгөөд хамгийн тайван.{" "}
              <code className="prose-code">dot</code> нь нягт жагсаалт дахь төлөвт тохирно.
            </>
          }
        >
          <code className="prose-code">flat</code> is the default and the quietest.{" "}
          <code className="prose-code">dot</code> suits statuses in dense lists.
        </Tx>
      </p>
      <Example
        className="flex flex-col gap-3"
        code={`<Chip variant="solid" color="primary">Solid</Chip>
<Chip variant="flat" color="primary">Flat</Chip>
<Chip variant="outlined" color="primary">Outlined</Chip>
<Chip variant="dot" color="success">Online</Chip>`}
      >
        {(["solid", "flat", "outlined"] as const).map((v) => (
          <div key={v} className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <Chip key={c} variant={v} color={c} className="capitalize">
                {v}
              </Chip>
            ))}
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <Chip variant="dot" color="success">
            Online
          </Chip>
          <Chip variant="dot" color="warning">
            Away
          </Chip>
          <Chip variant="dot" color="danger">
            Busy
          </Chip>
          <Chip variant="dot">Offline</Chip>
        </div>
      </Example>
    </Section>

    <Section title="Sizes">
      <Example
        className="flex flex-wrap items-center gap-2"
        code={`<Chip size="sm">Small</Chip>
<Chip size="md">Medium</Chip>
<Chip size="lg">Large</Chip>`}
      >
        <Chip size="sm">Small</Chip>
        <Chip size="md">Medium</Chip>
        <Chip size="lg">Large</Chip>
      </Example>
    </Section>

    <Section title="Removable">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code className="prose-code">onClose</code> хаах товч нэмнэ. Screen reader зөвхөн
              «Remove» биш «Remove React» гэж хэлэхийн тулд chip-ийг нэрлэсэн{" "}
              <code className="prose-code">closeLabel</code> өг.
            </>
          }
        >
          <code className="prose-code">onClose</code> adds a close button. Give it a{" "}
          <code className="prose-code">closeLabel</code> that names the chip, so a screen reader
          says “Remove React”, not just “Remove”.
        </Tx>
      </p>
      <Example
        code={`const [tags, setTags] = useState(["React", "TypeScript", "Design systems"]);

{tags.map((t) => (
  <Chip
    key={t}
    onClose={() => setTags((all) => all.filter((x) => x !== t))}
    closeLabel={\`Remove \${t}\`}
  >
    {t}
  </Chip>
))}`}
      >
        <Filters />
      </Example>
    </Section>

    <Section title="With avatar or icon">
      <Example
        className="flex flex-wrap gap-2"
        code={`<Chip avatar={<Avatar name="Ada Lovelace" size="sm" />}>Ada Lovelace</Chip>
<Chip color="success" startContent={<CheckIcon />}>Verified</Chip>`}
      >
        <Chip avatar={<Avatar name="Ada Lovelace" size="sm" />}>Ada Lovelace</Chip>
        <Chip
          color="success"
          startContent={
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
              <path
                d="M4 8.5l2.5 2.5L12 5.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
        >
          Verified
        </Chip>
      </Example>
    </Section>

    <Section title="Radius">
      <Example
        className="flex flex-wrap gap-2"
        code={`<Chip radius="none">None</Chip>
<Chip radius="sm">Small</Chip>
<Chip radius="md">Medium</Chip>
<Chip radius="lg">Large</Chip>
<Chip radius="full">Full</Chip>`}
      >
        <Chip radius="none">None</Chip>
        <Chip radius="sm">Small</Chip>
        <Chip radius="md">Medium</Chip>
        <Chip radius="lg">Large</Chip>
        <Chip radius="full">Full</Chip>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable
        of="Chip"
        props={[
          { name: "variant", type: "", description: "Visual weight. dot adds a status dot." },
          { name: "color", type: "", description: "Color of the chip, or of the dot." },
          { name: "size", type: "", description: "Height and text size." },
          { name: "radius", type: "", description: "Corner rounding." },
        ]}
      />
    </Section>
  </div>
);

export default ChipDocs;
