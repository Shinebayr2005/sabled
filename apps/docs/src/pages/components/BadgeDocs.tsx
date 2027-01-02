import { Badge, Avatar } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const BadgeDocs = () => {
  return (
    <div>
      <Section title="Playground">
        <Playground
          childrenCode={`<Avatar name="Jane Doe" />`}
          of="Badge"
          component={Badge as never}
          include={["variant", "color", "size", "placement", "dot", "showOutline", "invisible"]}
          fixedProps={{ content: "5", children: <Avatar name="Jane Doe" /> }}
          fixedCode={['content="5"']}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          className="flex flex-wrap gap-4"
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
        >
          <Badge content="5">
            <div className="w-10 h-10 bg-line rounded-lg" />
          </Badge>
          <Badge content="99+">
            <div className="w-10 h-10 bg-line rounded-lg" />
          </Badge>
          <Badge content="">
            <div className="w-10 h-10 bg-line rounded-lg" />
          </Badge>
        </Example>
      </Section>

      <Section title="Variants, colors and sizes">
        <Example
          className="flex flex-col gap-6"
          code={`<Badge content="5" variant="flat" color="primary">…</Badge>
<Badge content="5" color="success">…</Badge>
<Badge content="5" size="lg">…</Badge>`}
        >
          <div className="flex flex-wrap gap-6">
            {(["solid", "flat", "faded", "shadow"] as const).map((v) => (
              <Badge key={v} content={v} variant={v} color="primary">
                <div className="w-10 h-10 bg-line rounded-lg" />
              </Badge>
            ))}
          </div>
          <div className="flex flex-wrap gap-6">
            {(["default", "primary", "secondary", "success", "warning", "danger"] as const).map(
              (c, i) => (
                <Badge key={c} content={i + 1} color={c}>
                  <div className="w-10 h-10 bg-line rounded-lg" />
                </Badge>
              ),
            )}
          </div>
          <div className="flex flex-wrap gap-6">
            {(["sm", "md", "lg"] as const).map((s) => (
              <Badge key={s} content={s} size={s} color="primary">
                <div className="w-10 h-10 bg-line rounded-lg" />
              </Badge>
            ))}
          </div>
        </Example>
      </Section>

      <Section title="Placements">
        <Example
          className="flex flex-wrap gap-8"
          code={`<Badge content="3" placement="top-left"><Avatar name="John Doe" /></Badge>

// status dot
<Badge content="" color="success" placement="bottom-right"><Avatar name="Jane Smith" /></Badge>`}
        >
          <Badge content="3" color="danger" placement="top-right">
            <Avatar name="John Doe" />
          </Badge>
          <Badge content="3" color="danger" placement="top-left">
            <Avatar name="Bob Wilson" />
          </Badge>
          <Badge content="" color="success" placement="bottom-right">
            <Avatar name="Jane Smith" />
          </Badge>
          <Badge content="" color="success" placement="bottom-left">
            <Avatar name="Ada Lovelace" />
          </Badge>
        </Example>
      </Section>

      <Section title="Standalone Badge">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Badge content="New" color="primary" />
<Badge content="Sale" color="danger" />
<Badge content="Beta" color="secondary" />`}
        >
          <Badge content="New" color="primary" />
          <Badge content="Sale" color="danger" />
          <Badge content="Beta" color="secondary" />
          <Badge content="Pro" color="success" />
        </Example>
      </Section>

      <Section title="Max and Zero">
        <Example
          className="flex flex-wrap items-center gap-8"
          code={`<Badge content={120} max={99} color="danger"><Avatar name="Max" /></Badge>
<Badge content={0} color="primary"><Avatar name="Zero" /></Badge>
<Badge content={0} showZero={false} color="primary"><Avatar name="Hidden" /></Badge>`}
        >
          <Badge content={120} max={99} color="danger">
            <Avatar name="Max" />
          </Badge>
          <Badge content={0} color="primary">
            <Avatar name="Zero" />
          </Badge>
          <Badge content={0} showZero={false} color="primary">
            <Avatar name="Hidden" />
          </Badge>
        </Example>
      </Section>

      <Section title="Processing">
        <Example
          className="flex flex-wrap items-center gap-8"
          code={`<Badge dot processing color="success" />
<Badge content="Live" processing color="danger" />
<Badge content="" processing color="success"><Avatar name="Online" /></Badge>`}
        >
          <Badge dot processing color="success" />
          <Badge content="Live" processing color="danger" />
          <Badge content="" processing color="success">
            <Avatar name="Online" />
          </Badge>
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Badge"
          props={[
            {
              name: "children",
              type: "ReactNode",
              default: "-",
              description: "Element to attach badge to",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default BadgeDocs;
