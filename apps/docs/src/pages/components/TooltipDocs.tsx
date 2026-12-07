import { useState } from "react";
import { Tooltip, Button } from "sabled";
import { Playground } from "../../components/Playground";

const ControlledTooltip = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Tooltip content="I follow the switch" isOpen={open} onOpenChange={setOpen} offset={12}>
        <Button variant="flat">Target</Button>
      </Tooltip>
      <Button onClick={() => setOpen(!open)}>{open ? "Hide" : "Show"}</Button>
    </>
  );
};
import { Example, PropTable, Section } from "../../components/DocComponents";

const TooltipDocs = () => {
  return (
    <div>
      <Section title="Playground">
        <Playground
          childrenCode={`<Button variant="bordered">Hover me</Button>`}
          of="Tooltip"
          component={Tooltip as never}
          include={["placement", "color", "size", "variant", "showArrow", "trigger"]}
          fixedProps={{
            content: "I am a tooltip",
            children: <Button variant="bordered">Hover me</Button>,
          }}
          fixedCode={['content="I am a tooltip"']}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          className="flex gap-4"
          code={`<Tooltip content="This is a tooltip">
  <Button>Hover me</Button>
</Tooltip>`}
        >
          <Tooltip content="This is a tooltip">
            <Button>Hover me</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Placements">
        <Example
          className="flex flex-wrap gap-4 justify-center py-8"
          code={`<Tooltip content="Top" placement="top">...</Tooltip>
<Tooltip content="Bottom" placement="bottom">...</Tooltip>
<Tooltip content="Left" placement="left">...</Tooltip>
<Tooltip content="Right" placement="right">...</Tooltip>`}
        >
          <Tooltip content="Top tooltip" placement="top">
            <Button variant="bordered">Top</Button>
          </Tooltip>
          <Tooltip content="Bottom tooltip" placement="bottom">
            <Button variant="bordered">Bottom</Button>
          </Tooltip>
          <Tooltip content="Left tooltip" placement="left">
            <Button variant="bordered">Left</Button>
          </Tooltip>
          <Tooltip content="Right tooltip" placement="right">
            <Button variant="bordered">Right</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Colors">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Tooltip content="Default" color="default">
  <Button variant="bordered">Default</Button>
</Tooltip>
<Tooltip content="Primary" color="primary">
  <Button variant="bordered">Primary</Button>
</Tooltip>
<Tooltip content="Secondary" color="secondary">
  <Button variant="bordered">Secondary</Button>
</Tooltip>
<Tooltip content="Success" color="success">
  <Button variant="bordered">Success</Button>
</Tooltip>
<Tooltip content="Warning" color="warning">
  <Button variant="bordered">Warning</Button>
</Tooltip>
<Tooltip content="Danger" color="danger">
  <Button variant="bordered">Danger</Button>
</Tooltip>`}
        >
          <Tooltip content="Default" color="default">
            <Button variant="bordered">Default</Button>
          </Tooltip>
          <Tooltip content="Primary" color="primary">
            <Button variant="bordered">Primary</Button>
          </Tooltip>
          <Tooltip content="Secondary" color="secondary">
            <Button variant="bordered">Secondary</Button>
          </Tooltip>
          <Tooltip content="Success" color="success">
            <Button variant="bordered">Success</Button>
          </Tooltip>
          <Tooltip content="Warning" color="warning">
            <Button variant="bordered">Warning</Button>
          </Tooltip>
          <Tooltip content="Danger" color="danger">
            <Button variant="bordered">Danger</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Variants">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Tooltip content="Solid variant" variant="solid">
  <Button variant="bordered">Solid</Button>
</Tooltip>
<Tooltip content="Bordered variant" variant="bordered">
  <Button variant="bordered">Bordered</Button>
</Tooltip>
<Tooltip content="Light variant" variant="light">
  <Button variant="bordered">Light</Button>
</Tooltip>
<Tooltip content="Flat variant" variant="flat">
  <Button variant="bordered">Flat</Button>
</Tooltip>
<Tooltip content="Shadow variant" variant="shadow">
  <Button variant="bordered">Shadow</Button>
</Tooltip>`}
        >
          <Tooltip content="Solid variant" variant="solid">
            <Button variant="bordered">Solid</Button>
          </Tooltip>
          <Tooltip content="Bordered variant" variant="bordered">
            <Button variant="bordered">Bordered</Button>
          </Tooltip>
          <Tooltip content="Light variant" variant="light">
            <Button variant="bordered">Light</Button>
          </Tooltip>
          <Tooltip content="Flat variant" variant="flat">
            <Button variant="bordered">Flat</Button>
          </Tooltip>
          <Tooltip content="Shadow variant" variant="shadow">
            <Button variant="bordered">Shadow</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Sizes">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Tooltip content="Small tooltip" size="sm">
  <Button variant="bordered">Small</Button>
</Tooltip>
<Tooltip content="Medium tooltip" size="md">
  <Button variant="bordered">Medium</Button>
</Tooltip>
<Tooltip content="Large tooltip" size="lg">
  <Button variant="bordered">Large</Button>
</Tooltip>`}
        >
          <Tooltip content="Small tooltip" size="sm">
            <Button variant="bordered">Small</Button>
          </Tooltip>
          <Tooltip content="Medium tooltip" size="md">
            <Button variant="bordered">Medium</Button>
          </Tooltip>
          <Tooltip content="Large tooltip" size="lg">
            <Button variant="bordered">Large</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Animations">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Tooltip content="Scale animation" animation="scale">
  <Button variant="bordered">Scale</Button>
</Tooltip>
<Tooltip content="Fade animation" animation="fade">
  <Button variant="bordered">Fade</Button>
</Tooltip>
<Tooltip content="Slide animation" animation="slide">
  <Button variant="bordered">Slide</Button>
</Tooltip>
<Tooltip content="Bounce animation" animation="bounce">
  <Button variant="bordered">Bounce</Button>
</Tooltip>`}
        >
          <Tooltip content="Scale animation" animation="scale">
            <Button variant="bordered">Scale</Button>
          </Tooltip>
          <Tooltip content="Fade animation" animation="fade">
            <Button variant="bordered">Fade</Button>
          </Tooltip>
          <Tooltip content="Slide animation" animation="slide">
            <Button variant="bordered">Slide</Button>
          </Tooltip>
          <Tooltip content="Bounce animation" animation="bounce">
            <Button variant="bordered">Bounce</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="With Arrow">
        <Example
          className="flex gap-4"
          code={`<Tooltip content="With arrow" showArrow>...</Tooltip>
<Tooltip content="Without arrow" showArrow={false}>...</Tooltip>`}
        >
          <Tooltip content="With arrow" showArrow>
            <Button variant="bordered">With Arrow</Button>
          </Tooltip>
          <Tooltip content="Without arrow" showArrow={false}>
            <Button variant="bordered">Without Arrow</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Custom Delay">
        <Example
          className="flex gap-4"
          code={`<Tooltip content="Instant" delay={0}>...</Tooltip>
<Tooltip content="Normal" delay={500}>...</Tooltip>
<Tooltip content="Long" delay={1000}>...</Tooltip>`}
        >
          <Tooltip content="Instant (0ms)" delay={0}>
            <Button variant="bordered">No Delay</Button>
          </Tooltip>
          <Tooltip content="Normal (500ms)" delay={500}>
            <Button variant="bordered">Normal Delay</Button>
          </Tooltip>
          <Tooltip content="Long (1000ms)" delay={1000}>
            <Button variant="bordered">Long Delay</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Rich Content">
        <Example
          code={`<Tooltip 
  content={
    <div>
      <p className="font-semibold">Tooltip Title</p>
      <p>Rich content with multiple lines.</p>
    </div>
  }
>
  <Button>Rich Content</Button>
</Tooltip>`}
        >
          <Tooltip
            content={
              <div className="space-y-1">
                <p className="font-semibold">Tooltip Title</p>
                <p className="text-sm opacity-80">
                  This tooltip has rich content with multiple lines.
                </p>
              </div>
            }
          >
            <Button>Rich Content</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Disabled">
        <Example code={`<Tooltip content="Hidden" isDisabled>...</Tooltip>`}>
          <Tooltip content="You won't see this" isDisabled>
            <Button variant="bordered">Tooltip Disabled</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Trigger">
        <Example
          className="flex flex-wrap items-center gap-4"
          code={`<Tooltip content="Opens on hover or focus">...</Tooltip>
<Tooltip content="Keyboard focus only" trigger="focus">...</Tooltip>
<Tooltip content="Toggle on click" trigger="click">...</Tooltip>`}
        >
          <Tooltip content="Opens on hover or focus">
            <Button variant="flat">Hover (default)</Button>
          </Tooltip>
          <Tooltip content="Opens on keyboard focus only" trigger="focus">
            <Button variant="flat">Focus</Button>
          </Tooltip>
          <Tooltip content="Click again, press outside or Escape to close" trigger="click">
            <Button variant="flat">Click</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Controlled">
        <Example
          className="flex flex-wrap items-center gap-4"
          code={`const [open, setOpen] = useState(false);

<Tooltip content="I follow the switch" isOpen={open} onOpenChange={setOpen} offset={12}>
  <Button variant="flat">Target</Button>
</Tooltip>
<Button onClick={() => setOpen(!open)}>{open ? "Hide" : "Show"}</Button>`}
        >
          <ControlledTooltip />
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Tooltip"
          props={[
            { name: "content", type: "ReactNode", default: "-", description: "Tooltip content" },
            { name: "children", type: "ReactNode", default: "-", description: "Trigger element" },
            {
              name: "placement",
              type: '"top" | "bottom" | "left" | "right"',
              default: '"top"',
              description: "Tooltip position",
            },
            {
              name: "color",
              type: '"default" | "primary" | "secondary" | "success" | "warning" | "danger" | "info"',
              default: '"default"',
              description: "Color scheme",
            },
            {
              name: "variant",
              type: '"solid" | "bordered" | "light" | "flat" | "shadow"',
              default: '"solid"',
              description: "Visual variant",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Tooltip size",
            },
            {
              name: "animation",
              type: '"scale" | "fade" | "slide" | "bounce"',
              default: '"scale"',
              description: "Animation type",
            },
            {
              name: "showArrow",
              type: "boolean",
              default: "true",
              description: "Show arrow pointer",
            },
            { name: "delay", type: "number", default: "500", description: "Show delay in ms" },
            { name: "closeDelay", type: "number", default: "100", description: "Hide delay in ms" },
            { name: "maxWidth", type: "string", default: '"210px"', description: "Maximum width" },
            {
              name: "isDisabled",
              type: "boolean",
              default: "false",
              description: "Disable tooltip",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default TooltipDocs;
