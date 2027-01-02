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

      <Section title="Placement, arrow, animation and delay">
        <Example
          className="flex flex-col gap-4"
          code={`<Tooltip content="On the right" placement="right">…</Tooltip>
<Tooltip content="No arrow" showArrow={false}>…</Tooltip>
<Tooltip content="Slides in" animation="slide">…</Tooltip>
<Tooltip content="At once" delay={0}>…</Tooltip>`}
        >
          <div className="flex flex-wrap gap-3">
            {(["top", "bottom", "left", "right"] as const).map((p) => (
              <Tooltip key={p} content={`placement="${p}"`} placement={p}>
                <Button variant="outlined">{p}</Button>
              </Tooltip>
            ))}
            <Tooltip content="showArrow={false}" showArrow={false}>
              <Button variant="outlined">no arrow</Button>
            </Tooltip>
          </div>
          <div className="flex flex-wrap gap-3">
            {(["scale", "fade", "slide", "bounce"] as const).map((a) => (
              <Tooltip key={a} content={`animation="${a}"`} animation={a}>
                <Button variant="outlined">{a}</Button>
              </Tooltip>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            {[0, 500, 1000].map((ms) => (
              <Tooltip key={ms} content={`delay={${ms}}`} delay={ms}>
                <Button variant="outlined">{ms} ms</Button>
              </Tooltip>
            ))}
          </div>
        </Example>
      </Section>

      <Section title="Variants, colors and sizes">
        <Example
          className="flex flex-col gap-4"
          code={`<Tooltip content="Flat" variant="flat">…</Tooltip>
<Tooltip content="Success" color="success">…</Tooltip>
<Tooltip content="Large" size="lg">…</Tooltip>`}
        >
          <div className="flex flex-wrap gap-3">
            {(["solid", "outlined", "light", "flat", "shadow"] as const).map((v) => (
              <Tooltip key={v} content={`variant="${v}"`} variant={v}>
                <Button variant="outlined">{v}</Button>
              </Tooltip>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            {(["default", "primary", "secondary", "success", "warning", "danger"] as const).map(
              (c) => (
                <Tooltip key={c} content={`color="${c}"`} color={c}>
                  <Button variant="outlined">{c}</Button>
                </Tooltip>
              ),
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            {(["sm", "md", "lg"] as const).map((s) => (
              <Tooltip key={s} content={`size="${s}"`} size={s}>
                <Button variant="outlined">{s}</Button>
              </Tooltip>
            ))}
          </div>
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

      <Section title="Trigger">
        <Example
          className="flex flex-wrap items-center gap-4"
          code={`<Tooltip content="Opens on hover or focus">...</Tooltip>
<Tooltip content="Keyboard focus only" trigger="focus">...</Tooltip>
<Tooltip content="Toggle on click" trigger="click">...</Tooltip>
<Tooltip content="Never opens" disabled>...</Tooltip>`}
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
          <Tooltip content="You won't see this" disabled>
            <Button variant="flat">Disabled</Button>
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
            { name: "children", type: "ReactNode", default: "-", description: "Trigger element" },
          ]}
        />
      </Section>
    </div>
  );
};

export default TooltipDocs;
