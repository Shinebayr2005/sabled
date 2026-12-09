import { Container } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { DemoBox } from "./_demo";

const ContainerDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Container"
        component={Container as never}
        include={["size", "padded"]}
        initial={{ size: "sm" }}
        fixedProps={{ children: <DemoBox>Content stays within the width</DemoBox> }}
        childrenCode="…"
        frame={(node) => (
          <div className="w-full rounded-lg border border-dashed border-line py-3">{node}</div>
        )}
      />
    </Section>

    <Section title="Page layout">
      <Example
        className="w-full"
        code={`<Container size="lg">
  <h1>Settings</h1>
  …
</Container>`}
      >
        <div className="w-full rounded-lg border border-dashed border-line py-3">
          <Container size="md">
            <DemoBox>size="md" (48rem max)</DemoBox>
          </Container>
        </div>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Container" />
    </Section>
  </div>
);

export default ContainerDocs;
