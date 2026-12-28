import { Button, ButtonGroup } from "sabled";
import { Playground } from "../../components/Playground";
import {
  CodeBlock,
  DemoBox,
  Example,
  PropTable,
  Section,
  SubSection,
} from "../../components/DocComponents";
import { Tx } from "../../Tx";

const ButtonDocs = () => {
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Button"
          component={Button as never}
          include={[
            "variant",
            "color",
            "size",
            "radius",
            "loading",
            "disabled",
            "iconOnly",
            "fullWidth",
          ]}
          initial={{ color: "primary" }}
          children="Button"
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Button>Default</Button>
<Button color="primary">Primary</Button>
<Button color="secondary">Secondary</Button>
<Button color="success">Success</Button>
<Button color="warning">Warning</Button>
<Button color="danger">Danger</Button>`}
        >
          <Button>Default</Button>
          <Button color="primary">Primary</Button>
          <Button color="secondary">Secondary</Button>
          <Button color="success">Success</Button>
          <Button color="warning">Warning</Button>
          <Button color="danger">Danger</Button>
        </Example>
      </Section>

      <Section title="Variants">
        <p className="text-ink-muted mb-4">
          <Tx
            mn={
              <>
                Variant бүр өнгө бүртэй ажиллана: default, primary, secondary, success, warning,
                danger.
              </>
            }
          >
            Every variant works with every color: default, primary, secondary, success, warning and
            danger.
          </Tx>
        </p>
        {(
          [
            "solid",
            "flat",
            "outlined",
            "ghost",
            "shadow",
            "faded",
            "gradient",
            "dashed",
            "link",
          ] as const
        ).map((variant) => (
          <SubSection key={variant} title={variant[0].toUpperCase() + variant.slice(1)}>
            <DemoBox className="flex flex-wrap gap-3">
              {(["default", "primary", "secondary", "success", "warning", "danger"] as const).map(
                (color) => (
                  <Button key={color} variant={variant} color={color}>
                    {color[0].toUpperCase() + color.slice(1)}
                  </Button>
                ),
              )}
            </DemoBox>
          </SubSection>
        ))}
        <div className="mt-4">
          <CodeBlock
            code={`<Button variant="solid" color="primary">Solid</Button>
<Button variant="flat" color="secondary">Flat</Button>
<Button variant="outlined" color="success">Outlined</Button>
<Button variant="ghost" color="warning">Ghost</Button>
<Button variant="shadow" color="danger">Shadow</Button>
<Button variant="faded">Faded</Button>
<Button variant="gradient" color="primary">Gradient</Button>
<Button variant="dashed">Dashed</Button>
<Button variant="link" color="primary">Link</Button>`}
          />
        </div>
      </Section>

      <Section title="Sizes">
        <Example
          className="flex flex-wrap items-center gap-4"
          code={`<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>`}
        >
          <Button size="sm" color="primary">
            Small
          </Button>
          <Button size="md" color="primary">
            Medium
          </Button>
          <Button size="lg" color="primary">
            Large
          </Button>
        </Example>
      </Section>

      <Section title="Radius">
        <Example
          className="flex flex-wrap items-center gap-4"
          code={`<Button radius="none" color="primary">
  None
</Button>
<Button radius="sm" color="primary">
  Small
</Button>
<Button radius="md" color="primary">
  Medium
</Button>
<Button radius="lg" color="primary">
  Large
</Button>
<Button radius="full" color="primary">
  Full
</Button>`}
        >
          <Button radius="none" color="primary">
            None
          </Button>
          <Button radius="sm" color="primary">
            Small
          </Button>
          <Button radius="md" color="primary">
            Medium
          </Button>
          <Button radius="lg" color="primary">
            Large
          </Button>
          <Button radius="full" color="primary">
            Full
          </Button>
        </Example>
      </Section>

      <Section title="States">
        <SubSection title="Disabled">
          <Example
            className="flex flex-wrap gap-4"
            code={`<Button disabled>Disabled</Button>
<Button disabled color="primary">
  Disabled Primary
</Button>`}
          >
            <Button disabled>Disabled</Button>
            <Button disabled color="primary">
              Disabled Primary
            </Button>
          </Example>
        </SubSection>

        <SubSection title="Loading">
          <Example
            className="flex flex-wrap gap-4"
            code={`<Button loading>Loading</Button>
<Button loading color="primary">
  Loading
</Button>`}
          >
            <Button loading>Loading</Button>
            <Button loading color="primary">
              Loading
            </Button>
          </Example>
        </SubSection>
      </Section>

      <Section title="With Icons">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Button
  color="primary"
  startContent={
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 4v16m8-8H4"
      />
    </svg>
  }
>
  Add Item
</Button>
<Button
  color="danger"
  endContent={
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    </svg>
  }
>
  Delete
</Button>`}
        >
          <Button
            color="primary"
            startContent={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
            }
          >
            Add Item
          </Button>
          <Button
            color="danger"
            endContent={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            }
          >
            Delete
          </Button>
        </Example>
      </Section>

      <Section title="Full Width">
        <Example
          code={`<Button fullWidth color="primary">
  Full Width Button
</Button>`}
        >
          <Button fullWidth color="primary">
            Full Width Button
          </Button>
        </Example>
      </Section>

      <Section title="Icon Only">
        <Example
          className="flex flex-wrap items-center gap-4"
          code={`<Button iconOnly aria-label="Settings" variant="flat">
  <GearIcon />
</Button>
<Button iconOnly aria-label="Saving" color="primary" loading>
  <GearIcon />
</Button>`}
        >
          <Button iconOnly aria-label="Settings" variant="flat">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </svg>
          </Button>
          <Button iconOnly aria-label="Settings" color="primary" radius="full">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </svg>
          </Button>
          <Button iconOnly aria-label="Saving" color="primary" loading>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </svg>
          </Button>
        </Example>
      </Section>

      <Section title="As a Link">
        <Example
          className="flex flex-wrap items-center gap-4"
          code={`<Button href="/docs" color="primary" variant="flat">Go to docs</Button>
<Button href="https://github.com/Shinebayr2005/sabled" target="_blank" variant="outlined">
  GitHub
</Button>`}
        >
          <Button href="/components/input" color="primary" variant="flat">
            Go to Input
          </Button>
          <Button href="https://github.com/Shinebayr2005/sabled" target="_blank" variant="outlined">
            GitHub
          </Button>
          <Button href="/components/button" disabled>
            Disabled link
          </Button>
        </Example>
      </Section>

      <Section title="Button Group">
        <p className="leading-relaxed text-ink-muted">
          <Tx
            mn={
              <>
                <code>ButtonGroup</code> холбоотой товчнуудыг нэг мөр болгож, variant, color,
                size-аа тэдэнд өгнө; товчны өөрийн prop давуу эрхтэй хэвээр. Товчнууд юунд
                зориулагдсаныг screen reader мэдэхийн тулд бүлэгт <code>aria-label</code> өг.
              </>
            }
          >
            <code>ButtonGroup</code> joins related buttons into one bar and hands them its variant,
            color and size; a button's own prop still wins. Give the group an{" "}
            <code>aria-label</code> so screen readers know what the buttons are for.
          </Tx>
        </p>
        <Example
          className="flex flex-col items-start gap-4"
          code={`<ButtonGroup aria-label="Text alignment" variant="outlined">
  <Button>Left</Button>
  <Button>Center</Button>
  <Button>Right</Button>
</ButtonGroup>

<ButtonGroup aria-label="Merge" color="primary">
  <Button>Merge</Button>
  <Button iconOnly aria-label="More merge options"><ChevronDown /></Button>
</ButtonGroup>

<ButtonGroup aria-label="View" attached={false} variant="flat">…</ButtonGroup>`}
        >
          <ButtonGroup aria-label="Text alignment" variant="outlined">
            <Button>Left</Button>
            <Button>Center</Button>
            <Button>Right</Button>
          </ButtonGroup>
          <ButtonGroup aria-label="Merge" color="primary">
            <Button>Merge</Button>
            <Button iconOnly aria-label="More merge options">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
                <path
                  d="M4 6l4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Button>
          </ButtonGroup>
          <ButtonGroup aria-label="View" attached={false} variant="flat">
            <Button>Day</Button>
            <Button>Week</Button>
            <Button>Month</Button>
          </ButtonGroup>
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Button"
          props={[
            {
              name: "variant",
              type: '"solid" | "flat" | "faded" | "shadow" | "outlined" | "ghost"',
              default: '"solid"',
              description: "The visual style of the button",
            },
            {
              name: "color",
              type: '"default" | "primary" | "secondary" | "success" | "warning" | "danger"',
              default: '"default"',
              description: "The color scheme of the button",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "The size of the button",
            },
            {
              name: "radius",
              type: '"none" | "sm" | "md" | "lg" | "full"',
              default: '"md"',
              description: "The border radius of the button",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Whether the button is disabled",
            },
            {
              name: "loading",
              type: "boolean",
              default: "false",
              description: "Shows a loading spinner",
            },
            {
              name: "fullWidth",
              type: "boolean",
              default: "false",
              description: "Makes the button full width",
            },
            {
              name: "startContent",
              type: "ReactNode",
              default: "-",
              description: "Content to display before the button text",
            },
            {
              name: "endContent",
              type: "ReactNode",
              default: "-",
              description: "Content to display after the button text",
            },
            {
              name: "onClick",
              type: "(event: MouseEvent) => void",
              default: "-",
              description: "Click event handler",
            },
          ]}
        />
        <PropTable of="ButtonGroup" />
      </Section>
    </div>
  );
};

export default ButtonDocs;
