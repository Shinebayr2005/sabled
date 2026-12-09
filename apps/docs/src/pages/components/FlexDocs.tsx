import { Button, Chip, Flex } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { DemoBox } from "./_demo";

const FlexDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Flex"
        component={Flex as never}
        include={["vertical", "gap", "align", "justify", "wrap", "reverse"]}
        initial={{ gap: "sm" }}
        fixedProps={{
          children: ["One", "Two", "Three"].map((n) => (
            <DemoBox key={n} className="min-w-20">
              {n}
            </DemoBox>
          )),
        }}
        childrenCode={"<Box>One</Box>\n<Box>Two</Box>\n<Box>Three</Box>"}
        frame={(node) => <div className="w-full max-w-md">{node}</div>}
      />
    </Section>

    <Section title="Space between">
      <Example
        className="w-full max-w-md"
        code={`<Flex justify="between" align="center">
  <strong>Invoices</strong>
  <Button size="sm">New invoice</Button>
</Flex>`}
      >
        <Flex justify="between" align="center" className="w-full">
          <strong className="text-ink">Invoices</strong>
          <Button size="sm">New invoice</Button>
        </Flex>
      </Example>
    </Section>

    <Section title="Wrapping">
      <Example
        className="w-full max-w-xs"
        code={`<Flex wrap gap={6}>
  {tags.map((t) => <Chip key={t}>{t}</Chip>)}
</Flex>`}
      >
        <Flex wrap gap={6}>
          {["react", "typescript", "a11y", "tailwind", "ssr", "dark mode", "rtl"].map((t) => (
            <Chip key={t} size="sm">
              {t}
            </Chip>
          ))}
        </Flex>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Flex" />
    </Section>
  </div>
);

export default FlexDocs;
