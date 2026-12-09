import { Blockquote } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const BlockquoteDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Blockquote"
        component={Blockquote as never}
        include={["color", "icon"]}
        children="Simplicity is prerequisite for reliability."
        fixedProps={{ cite: "Edsger W. Dijkstra" }}
        fixedCode={['cite="Edsger W. Dijkstra"']}
        frame={(node) => <div className="w-full max-w-md">{node}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        className="w-full max-w-md"
        code={`<Blockquote cite="Grace Hopper" icon>
  The most dangerous phrase in the language is "we've always done it this way."
</Blockquote>`}
      >
        <Blockquote cite="Grace Hopper" icon className="w-full">
          The most dangerous phrase in the language is &ldquo;we&rsquo;ve always done it this
          way.&rdquo;
        </Blockquote>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Blockquote" />
    </Section>
  </div>
);

export default BlockquoteDocs;
