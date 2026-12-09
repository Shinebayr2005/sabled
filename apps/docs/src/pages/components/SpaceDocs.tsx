import { Button, Divider, Link, Space } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const SpaceDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Space"
        component={Space as never}
        include={["size", "direction", "align", "wrap"]}
        fixedProps={{
          children: [
            <Button key="a" size="sm">
              Primary
            </Button>,
            <Button key="b" size="sm" variant="flat">
              Secondary
            </Button>,
            <Button key="c" size="sm" variant="ghost">
              Tertiary
            </Button>,
          ],
        }}
        childrenCode={`<Button>Primary</Button>\n<Button variant="flat">Secondary</Button>\n<Button variant="ghost">Tertiary</Button>`}
      />
    </Section>

    <Section title="With a split">
      <Example
        code={`<Space split={<Divider orientation="vertical" />}>
  <Link href="#">Docs</Link>
  <Link href="#">Pricing</Link>
  <Link href="#">Blog</Link>
</Space>`}
      >
        <Space split={<Divider orientation="vertical" />}>
          <Link href="#docs">Docs</Link>
          <Link href="#pricing">Pricing</Link>
          <Link href="#blog">Blog</Link>
        </Space>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Space" />
    </Section>
  </div>
);

export default SpaceDocs;
