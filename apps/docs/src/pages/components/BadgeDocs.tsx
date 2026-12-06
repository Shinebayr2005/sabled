import { Badge, Avatar } from "sabled";
import { CodeBlock, DemoBox, PropTable, Section } from "../../components/DocComponents";

const BadgeDocs = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Badge</h1>
        <p className="text-xl text-gray-600">
          Badges are used to highlight an item's status for quick recognition.
        </p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { Badge } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox className="flex flex-wrap gap-4">
          <Badge content="5">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="99+">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Badge content="5">
  <div className="w-10 h-10 bg-gray-200 rounded-lg" />
</Badge>

<Badge content="99+">
  <div className="w-10 h-10 bg-gray-200 rounded-lg" />
</Badge>

// Dot badge (empty content)
<Badge content="">
  <div className="w-10 h-10 bg-gray-200 rounded-lg" />
</Badge>`}
          />
        </div>
      </Section>

      <Section title="Colors">
        <DemoBox className="flex flex-wrap gap-6">
          <Badge content="1" color="default">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="2" color="primary">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="3" color="secondary">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="4" color="success">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="5" color="warning">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="6" color="danger">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
        </DemoBox>
      </Section>

      <Section title="Variants">
        <DemoBox className="flex flex-wrap gap-6">
          <Badge content="solid" variant="solid" color="primary">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="flat" variant="flat" color="primary">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="faded" variant="faded" color="primary">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="shadow" variant="shadow" color="primary">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
        </DemoBox>
      </Section>

      <Section title="Sizes">
        <DemoBox className="flex flex-wrap gap-6 items-center">
          <Badge content="sm" size="sm" color="primary">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="md" size="md" color="primary">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="lg" size="lg" color="primary">
            <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          </Badge>
        </DemoBox>
      </Section>

      <Section title="Placements">
        <DemoBox className="flex flex-wrap gap-8">
          <Badge content="TR" placement="top-right" color="primary">
            <div className="w-12 h-12 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="TL" placement="top-left" color="primary">
            <div className="w-12 h-12 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="BR" placement="bottom-right" color="primary">
            <div className="w-12 h-12 bg-gray-200 rounded-lg" />
          </Badge>
          <Badge content="BL" placement="bottom-left" color="primary">
            <div className="w-12 h-12 bg-gray-200 rounded-lg" />
          </Badge>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Badge content="1" placement="top-right">...</Badge>
<Badge content="1" placement="top-left">...</Badge>
<Badge content="1" placement="bottom-right">...</Badge>
<Badge content="1" placement="bottom-left">...</Badge>`}
          />
        </div>
      </Section>

      <Section title="With Avatar">
        <DemoBox className="flex flex-wrap gap-6">
          <Badge content="3" color="danger">
            <Avatar name="John Doe" />
          </Badge>
          <Badge content="" color="success">
            <Avatar name="Jane Smith" />
          </Badge>
          <Badge content="99+" color="primary">
            <Avatar name="Bob Wilson" />
          </Badge>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Badge content="3" color="danger">
  <Avatar name="John Doe" />
</Badge>

// Online status dot
<Badge content="" color="success">
  <Avatar name="Jane Smith" />
</Badge>`}
          />
        </div>
      </Section>

      <Section title="Standalone Badge">
        <DemoBox className="flex flex-wrap gap-4">
          <Badge content="New" color="primary" />
          <Badge content="Sale" color="danger" />
          <Badge content="Beta" color="secondary" />
          <Badge content="Pro" color="success" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Badge content="New" color="primary" />
<Badge content="Sale" color="danger" />
<Badge content="Beta" color="secondary" />`}
          />
        </div>
      </Section>

      <Section title="Max and Zero">
        <DemoBox className="flex flex-wrap items-center gap-8">
          <Badge content={120} max={99} color="danger">
            <Avatar name="Max" />
          </Badge>
          <Badge content={0} color="primary">
            <Avatar name="Zero" />
          </Badge>
          <Badge content={0} showZero={false} color="primary">
            <Avatar name="Hidden" />
          </Badge>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Badge content={120} max={99} color="danger"><Avatar name="Max" /></Badge>
<Badge content={0} color="primary"><Avatar name="Zero" /></Badge>
<Badge content={0} showZero={false} color="primary"><Avatar name="Hidden" /></Badge>`}
          />
        </div>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Badge"
          props={[
            {
              name: "content",
              type: "ReactNode",
              default: "-",
              description: "Badge content (empty for dot)",
            },
            {
              name: "children",
              type: "ReactNode",
              default: "-",
              description: "Element to attach badge to",
            },
            {
              name: "color",
              type: '"default" | "primary" | "secondary" | "success" | "warning" | "danger"',
              default: '"default"',
              description: "Badge color",
            },
            {
              name: "variant",
              type: '"solid" | "flat" | "faded" | "shadow"',
              default: '"solid"',
              description: "Visual variant",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Badge size",
            },
            {
              name: "placement",
              type: '"top-right" | "top-left" | "bottom-right" | "bottom-left"',
              default: '"top-right"',
              description: "Position relative to children",
            },
            {
              name: "radius",
              type: '"none" | "sm" | "md" | "lg" | "full"',
              default: '"full"',
              description: "Border radius",
            },
            {
              name: "isInvisible",
              type: "boolean",
              default: "false",
              description: "Hide the badge",
            },
            {
              name: "showOutline",
              type: "boolean",
              default: "false",
              description: "Show white outline ring border",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default BadgeDocs;
