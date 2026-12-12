import { Kbd } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const KbdDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example playground="Kbd" code={`<Kbd>Esc</Kbd>`}>
        {(previewProps) => (
          <>
            <Kbd {...previewProps}>Esc</Kbd>
          </>
        )}
      </Example>
    </Section>

    <Section title="Shortcuts">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              <code>mod</code> Apple төхөөрөмж дээр ⌘, бусад дээр Ctrl харуулна. Тэмдэгт товчнууд
              screen reader-т уншигдах нэртэй.
            </>
          }
        >
          <code>mod</code> shows ⌘ on Apple devices and Ctrl elsewhere. Symbol keys keep a spoken
          name for screen readers.
        </Tx>
      </p>
      <Example
        className="flex flex-col items-start gap-3"
        code={`<Kbd keys={["mod", "K"]} />
<Kbd keys={["shift", "alt", "up"]} />`}
      >
        <span className="flex items-center gap-2 text-sm text-ink">
          Search <Kbd keys={["mod", "K"]} />
        </span>
        <span className="flex items-center gap-2 text-sm text-ink">
          Move line up <Kbd keys={["shift", "alt", "up"]} />
        </span>
      </Example>
    </Section>

    <Section title="Sizes">
      <Example
        className="flex items-center gap-3"
        code={`<Kbd size="sm">K</Kbd> <Kbd size="md">K</Kbd> <Kbd size="lg">K</Kbd>`}
      >
        <Kbd size="sm">K</Kbd>
        <Kbd size="md">K</Kbd>
        <Kbd size="lg">K</Kbd>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Kbd" />
    </Section>
  </div>
);

export default KbdDocs;
