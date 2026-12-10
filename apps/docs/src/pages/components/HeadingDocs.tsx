import { Heading } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const HeadingDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Heading"
        component={Heading as never}
        include={["level", "size", "weight", "color", "align", "truncate"]}
        children="Ship the interface"
        frame={(node) => <div className="w-full max-w-md">{node}</div>}
      />
    </Section>

    <Section title="Levels">
      <Example
        className="flex flex-col gap-2"
        code={`<Heading level={1}>Heading 1</Heading>
<Heading level={2}>Heading 2</Heading>
…`}
      >
        {([1, 2, 3, 4, 5, 6] as const).map((l) => (
          <Heading key={l} level={l}>
            Heading {l}
          </Heading>
        ))}
      </Example>
    </Section>

    <Section title="Level vs size">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              <code>level</code> нь баримтын бүтцэд зориулагдсан (screen reader түүгээр үсэрдэг);{" "}
              <code>size</code> зөвхөн харагдах байдлыг өөрчилнө.
            </>
          }
        >
          <code>level</code> is for the document outline (screen readers jump by it);{" "}
          <code>size</code> only changes the look.
        </Tx>
      </p>
      <Example code={`<Heading level={2} size={5}>A small h2</Heading>`}>
        <Heading level={2} size={5}>
          A small h2
        </Heading>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Heading" />
    </Section>
  </div>
);

export default HeadingDocs;
