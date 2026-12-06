import { Button } from "sabled";
import { CodeBlock, DemoBox, PropTable, Section, SubSection } from "../../components/DocComponents";

const ButtonDocs = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Button</h1>
        <p className="text-xl text-gray-600">
          Buttons allow users to take actions with a single tap.
        </p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { Button } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox className="flex flex-wrap gap-4">
          <Button>Default</Button>
          <Button color="primary">Primary</Button>
          <Button color="secondary">Secondary</Button>
          <Button color="success">Success</Button>
          <Button color="warning">Warning</Button>
          <Button color="danger">Danger</Button>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Button>Default</Button>
<Button color="primary">Primary</Button>
<Button color="secondary">Secondary</Button>
<Button color="success">Success</Button>
<Button color="warning">Warning</Button>
<Button color="danger">Danger</Button>`}
          />
        </div>
      </Section>

      <Section title="Variants">
        <p className="text-gray-600 mb-4">
          Every variant works with every color: default, primary, secondary, success, warning and
          danger.
        </p>
        {(["solid", "flat", "bordered", "ghost", "shadow", "faded"] as const).map((variant) => (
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
<Button variant="bordered" color="success">Bordered</Button>
<Button variant="ghost" color="warning">Ghost</Button>
<Button variant="shadow" color="danger">Shadow</Button>
<Button variant="faded">Faded</Button>`}
          />
        </div>
      </Section>

      <Section title="Sizes">
        <DemoBox className="flex flex-wrap items-center gap-4">
          <Button size="sm" color="primary">
            Small
          </Button>
          <Button size="md" color="primary">
            Medium
          </Button>
          <Button size="lg" color="primary">
            Large
          </Button>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>`}
          />
        </div>
      </Section>

      <Section title="Radius">
        <DemoBox className="flex flex-wrap items-center gap-4">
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
        </DemoBox>
      </Section>

      <Section title="States">
        <SubSection title="Disabled">
          <DemoBox className="flex flex-wrap gap-4">
            <Button disabled>Disabled</Button>
            <Button disabled color="primary">
              Disabled Primary
            </Button>
          </DemoBox>
        </SubSection>

        <SubSection title="Loading">
          <DemoBox className="flex flex-wrap gap-4">
            <Button loading>Loading</Button>
            <Button loading color="primary">
              Loading
            </Button>
          </DemoBox>
        </SubSection>
      </Section>

      <Section title="With Icons">
        <DemoBox className="flex flex-wrap gap-4">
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
        </DemoBox>
      </Section>

      <Section title="Full Width">
        <DemoBox>
          <Button fullWidth color="primary">
            Full Width Button
          </Button>
        </DemoBox>
      </Section>

      <Section title="Icon Only">
        <DemoBox className="flex flex-wrap items-center gap-4">
          <Button isIconOnly aria-label="Settings" variant="flat">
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
          <Button isIconOnly aria-label="Settings" color="primary" radius="full">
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
          <Button isIconOnly aria-label="Saving" color="primary" isLoading>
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
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Button isIconOnly aria-label="Settings" variant="flat">
  <GearIcon />
</Button>
<Button isIconOnly aria-label="Saving" color="primary" isLoading>
  <GearIcon />
</Button>`}
          />
        </div>
      </Section>

      <Section title="As a Link">
        <DemoBox className="flex flex-wrap items-center gap-4">
          <Button href="#input" color="primary" variant="flat">
            Go to Input
          </Button>
          <Button href="https://github.com/Shinebayr2005/sabled" target="_blank" variant="bordered">
            GitHub
          </Button>
          <Button href="#button" isDisabled>
            Disabled link
          </Button>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Button href="/docs" color="primary" variant="flat">Go to docs</Button>
<Button href="https://github.com/Shinebayr2005/sabled" target="_blank" variant="bordered">
  GitHub
</Button>`}
          />
        </div>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Button"
          props={[
            {
              name: "variant",
              type: '"solid" | "flat" | "faded" | "shadow" | "bordered" | "ghost"',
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
      </Section>
    </div>
  );
};

export default ButtonDocs;
