import { useState } from "react";
import { Tooltip, Button } from "sabled";
import { Playground } from "../../components/Playground";

const ControlledTooltip = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Tooltip content="I follow the switch" open={open} onOpenChange={setOpen} offset={12}>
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
          childrenCode={`<Button variant="outlined">Hover me</Button>`}
          of="Tooltip"
          component={Tooltip as never}
          include={["placement", "color", "size", "variant", "showArrow", "trigger"]}
          fixedProps={{
            content: "I am a tooltip",
            children: <Button variant="outlined">Hover me</Button>,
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
            <Button variant="outlined">Top</Button>
          </Tooltip>
          <Tooltip content="Bottom tooltip" placement="bottom">
            <Button variant="outlined">Bottom</Button>
          </Tooltip>
          <Tooltip content="Left tooltip" placement="left">
            <Button variant="outlined">Left</Button>
          </Tooltip>
          <Tooltip content="Right tooltip" placement="right">
            <Button variant="outlined">Right</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Colors">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Tooltip content="Default" color="default">
  <Button variant="outlined">Default</Button>
</Tooltip>
<Tooltip content="Primary" color="primary">
  <Button variant="outlined">Primary</Button>
</Tooltip>
<Tooltip content="Secondary" color="secondary">
  <Button variant="outlined">Secondary</Button>
</Tooltip>
<Tooltip content="Success" color="success">
  <Button variant="outlined">Success</Button>
</Tooltip>
<Tooltip content="Warning" color="warning">
  <Button variant="outlined">Warning</Button>
</Tooltip>
<Tooltip content="Danger" color="danger">
  <Button variant="outlined">Danger</Button>
</Tooltip>`}
        >
          <Tooltip content="Default" color="default">
            <Button variant="outlined">Default</Button>
          </Tooltip>
          <Tooltip content="Primary" color="primary">
            <Button variant="outlined">Primary</Button>
          </Tooltip>
          <Tooltip content="Secondary" color="secondary">
            <Button variant="outlined">Secondary</Button>
          </Tooltip>
          <Tooltip content="Success" color="success">
            <Button variant="outlined">Success</Button>
          </Tooltip>
          <Tooltip content="Warning" color="warning">
            <Button variant="outlined">Warning</Button>
          </Tooltip>
          <Tooltip content="Danger" color="danger">
            <Button variant="outlined">Danger</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Variants">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Tooltip content="Solid variant" variant="solid">
  <Button variant="outlined">Solid</Button>
</Tooltip>
<Tooltip content="Outlined variant" variant="outlined">
  <Button variant="outlined">Outlined</Button>
</Tooltip>
<Tooltip content="Light variant" variant="light">
  <Button variant="outlined">Light</Button>
</Tooltip>
<Tooltip content="Flat variant" variant="flat">
  <Button variant="outlined">Flat</Button>
</Tooltip>
<Tooltip content="Shadow variant" variant="shadow">
  <Button variant="outlined">Shadow</Button>
</Tooltip>`}
        >
          <Tooltip content="Solid variant" variant="solid">
            <Button variant="outlined">Solid</Button>
          </Tooltip>
          <Tooltip content="Outlined variant" variant="outlined">
            <Button variant="outlined">Outlined</Button>
          </Tooltip>
          <Tooltip content="Light variant" variant="light">
            <Button variant="outlined">Light</Button>
          </Tooltip>
          <Tooltip content="Flat variant" variant="flat">
            <Button variant="outlined">Flat</Button>
          </Tooltip>
          <Tooltip content="Shadow variant" variant="shadow">
            <Button variant="outlined">Shadow</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Sizes">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Tooltip content="Small tooltip" size="sm">
  <Button variant="outlined">Small</Button>
</Tooltip>
<Tooltip content="Medium tooltip" size="md">
  <Button variant="outlined">Medium</Button>
</Tooltip>
<Tooltip content="Large tooltip" size="lg">
  <Button variant="outlined">Large</Button>
</Tooltip>`}
        >
          <Tooltip content="Small tooltip" size="sm">
            <Button variant="outlined">Small</Button>
          </Tooltip>
          <Tooltip content="Medium tooltip" size="md">
            <Button variant="outlined">Medium</Button>
          </Tooltip>
          <Tooltip content="Large tooltip" size="lg">
            <Button variant="outlined">Large</Button>
          </Tooltip>
        </Example>
      </Section>

      <Section title="Animations">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Tooltip content="Scale animation" animation="scale">
  <Button variant="outlined">Scale</Button>
</Tooltip>
<Tooltip content="Fade animation" animation="fade">
  <Button variant="outlined">Fade</Button>
</Tooltip>
<Tooltip content="Slide animation" animation="slide">
  <Button variant="outlined">Slide</Button>
</Tooltip>
<Tooltip content="Bounce animation" animation="bounce">
  <Button variant="outlined">Bounce</Button>
</Tooltip>`}
        >
          <Tooltip content="Scale animation" animation="scale">
            <Button variant="outlined">Scale</Button>
          </Tooltip>
          <Tooltip content="Fade animation" animation="fade">
            <Button variant="outlined">Fade</Button>
          </Tooltip>
          <Tooltip content="Slide animation" animation="slide">
            <Button variant="outlined">Slide</Button>
          </Tooltip>
          <Tooltip content="Bounce animation" animation="bounce">
            <Button variant="outlined">Bounce</Button>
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
            <Button variant="outlined">With Arrow</Button>
          </Tooltip>
          <Tooltip content="Without arrow" showArrow={false}>
            <Button variant="outlined">Without Arrow</Button>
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
            <Button variant="outlined">No Delay</Button>
          </Tooltip>
          <Tooltip content="Normal (500ms)" delay={500}>
            <Button variant="outlined">Normal Delay</Button>
          </Tooltip>
          <Tooltip content="Long (1000ms)" delay={1000}>
            <Button variant="outlined">Long Delay</Button>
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
        <Example code={`<Tooltip content="Hidden" disabled>...</Tooltip>`}>
          <Tooltip content="You won't see this" disabled>
            <Button variant="outlined">Tooltip Disabled</Button>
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

<Tooltip content="I follow the switch" open={open} onOpenChange={setOpen} offset={12}>
  <Button variant="flat">Target</Button>
</Tooltip>
<Button onClick={() => setOpen(!open)}>{open ? "Hide" : "Show"}</Button>`}
        >
          <ControlledTooltip />
        </Example>
      </Section>

      <Section title="Keep the content while closed">
        <Example
          code={`<Tooltip content={<img src="/preview.png" alt="Preview" />} keepMounted>
  <Button variant="flat">Preview</Button>
</Tooltip>`}
        >
          <Tooltip content="Already in the page before it shows" keepMounted>
            <Button variant="flat">Preview</Button>
          </Tooltip>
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
              type: '"solid" | "outlined" | "light" | "flat" | "shadow"',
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
              name: "disabled",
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
