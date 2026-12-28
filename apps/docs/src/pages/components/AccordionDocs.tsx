import { Accordion, AccordionItem, Avatar, Button } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

const faq = [
  {
    id: "shipping",
    title: "How long does shipping take?",
    body: "Orders ship within 2 business days. Delivery usually takes 3 to 5 days.",
  },
  {
    id: "returns",
    title: "Can I return an item?",
    body: "Yes, within 30 days of delivery, as long as it's unused and in its packaging.",
  },
  {
    id: "warranty",
    title: "What does the warranty cover?",
    body: "Two years against manufacturing defects. Accidental damage is not covered.",
  },
];

const items = faq.map((f) => (
  <AccordionItem key={f.id} id={f.id} title={f.title}>
    {f.body}
  </AccordionItem>
));

const Line = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
    <path d={d} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const AccordionDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Accordion"
        component={Accordion as never}
        include={["variant", "selectionMode", "compact", "hideIndicator", "disabled"]}
        fixedProps={{ children: items }}
        childrenCode={`
  <AccordionItem id="shipping" title="How long does shipping take?">…</AccordionItem>
  <AccordionItem id="returns" title="Can I return an item?">…</AccordionItem>
`}
        frame={(n) => <div className="w-full max-w-lg">{n}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        code={`<Accordion>
  <AccordionItem id="shipping" title="How long does shipping take?">
    Orders ship within 2 business days…
  </AccordionItem>
  <AccordionItem id="returns" title="Can I return an item?">…</AccordionItem>
  <AccordionItem id="warranty" title="What does the warranty cover?">…</AccordionItem>
</Accordion>`}
      >
        <Accordion>{items}</Accordion>
      </Example>
    </Section>

    <Section title="Multiple open">
      <Example
        code={`<Accordion selectionMode="multiple" defaultExpandedKeys={["shipping", "returns"]}>
  …
</Accordion>`}
      >
        <Accordion selectionMode="multiple" defaultExpandedKeys={["shipping", "returns"]}>
          {items}
        </Accordion>
      </Example>
    </Section>

    <Section title="Variants">
      <Example
        className="flex flex-col gap-8"
        code={`<Accordion variant="outlined">…</Accordion>
<Accordion variant="splitted">…</Accordion>
<Accordion variant="shadow">…</Accordion>`}
      >
        {(["outlined", "splitted", "shadow"] as const).map((v) => (
          <Accordion key={v} variant={v}>
            {items}
          </Accordion>
        ))}
      </Example>
    </Section>

    <Section title="Subtitle and start content">
      <Example
        code={`<Accordion variant="splitted">
  <AccordionItem
    id="ada"
    startContent={<Avatar name="Ada Lovelace" />}
    title="Ada Lovelace"
    subtitle="3 new messages"
  >
    …
  </AccordionItem>
</Accordion>`}
      >
        <Accordion variant="splitted">
          <AccordionItem
            id="ada"
            startContent={<Avatar name="Ada Lovelace" />}
            title="Ada Lovelace"
            subtitle="3 new messages"
          >
            The analysis is ready for review. I left notes on the second table.
          </AccordionItem>
          <AccordionItem
            id="grace"
            startContent={<Avatar name="Grace Hopper" />}
            title="Grace Hopper"
            subtitle="Shared a file"
          >
            compiler-notes.pdf
          </AccordionItem>
        </Accordion>
      </Example>
    </Section>

    <Section title="Compact and disabled">
      <Example
        code={`<Accordion compact>
  <AccordionItem id="a" title="Account">…</AccordionItem>
  <AccordionItem id="b" title="Billing" disabled>…</AccordionItem>
</Accordion>`}
      >
        <Accordion compact>
          <AccordionItem id="a" title="Account">
            Name, email and password.
          </AccordionItem>
          <AccordionItem id="b" title="Billing" disabled>
            Plan and invoices.
          </AccordionItem>
          <AccordionItem id="c" title="Sessions">
            Devices that are signed in.
          </AccordionItem>
        </Accordion>
      </Example>
    </Section>

    <Section title="Your own icon">
      <Example
        className="flex flex-col gap-8"
        code={`<Accordion expandIcon={(open) => (open ? <Minus /> : <Plus />)}>…</Accordion>
<Accordion expandIcon={<ArrowDown />} expandIconPlacement="start">…</Accordion>`}
      >
        <Accordion expandIcon={(open) => <Line d={open ? "M3.5 8h9" : "M8 3.5v9M3.5 8h9"} />}>
          {items}
        </Accordion>
        <Accordion expandIcon={<Line d="M4 6l4 4 4-4" />} expandIconPlacement="start">
          {items}
        </Accordion>
      </Example>
    </Section>

    <Section title="Buttons in the title row">
      <Example
        code={`<Accordion>
  <AccordionItem
    id="billing"
    title="Billing"
    endContent={<Button size="sm" variant="ghost">Edit</Button>}
  >
    …
  </AccordionItem>
</Accordion>`}
      >
        <Accordion>
          <AccordionItem
            id="billing"
            title="Billing"
            endContent={
              <Button size="sm" variant="ghost">
                Edit
              </Button>
            }
          >
            Your plan renews on 1 January.
          </AccordionItem>
          <AccordionItem id="team" title="Team">
            Eight people can edit this project.
          </AccordionItem>
        </Accordion>
      </Example>
    </Section>

    <Section title="Accessibility">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Гарчиг бүр нь гарчиг элемент доторх товч (анхдагчаар{" "}
              <code className="prose-code">h3</code>; хуудсандаа тааруулж{" "}
              <code className="prose-code">headingLevel</code>-ийг өөрчилнө). Сум товчоор гарчгууд
              хооронд шилжинэ. Хаагдсан хэсэг анимацтайгаар хумигдаж, дараа нь Tab-ын дарааллаас
              гарна.
            </>
          }
        >
          Each title is a button inside a heading (<code className="prose-code">h3</code> by
          default; set <code className="prose-code">headingLevel</code> to fit your page). The arrow
          keys move between titles. A closed panel animates shut, then leaves the tab order.
        </Tx>
      </p>
    </Section>

    <Section title="API Reference">
      <PropTable
        of="Accordion"
        props={[{ name: "variant", type: "", description: "Visual style." }]}
      />
      <PropTable of="AccordionItem" />
    </Section>
  </div>
);

export default AccordionDocs;
