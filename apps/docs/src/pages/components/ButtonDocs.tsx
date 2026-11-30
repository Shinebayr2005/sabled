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
        <SubSection title="Solid">
          <DemoBox className="flex flex-wrap gap-4">
            <Button variant="solid" color="primary">
              Solid
            </Button>
            <Button variant="solid" color="secondary">
              Solid
            </Button>
            <Button variant="solid" color="success">
              Solid
            </Button>
          </DemoBox>
        </SubSection>

        <SubSection title="Flat">
          <DemoBox className="flex flex-wrap gap-4">
            <Button variant="flat" color="primary">
              Flat
            </Button>
            <Button variant="flat" color="secondary">
              Flat
            </Button>
            <Button variant="flat" color="success">
              Flat
            </Button>
          </DemoBox>
        </SubSection>

        <SubSection title="Bordered">
          <DemoBox className="flex flex-wrap gap-4">
            <Button variant="bordered" color="primary">
              Bordered
            </Button>
            <Button variant="bordered" color="secondary">
              Bordered
            </Button>
            <Button variant="bordered" color="success">
              Bordered
            </Button>
          </DemoBox>
        </SubSection>

        <SubSection title="Ghost">
          <DemoBox className="flex flex-wrap gap-4">
            <Button variant="ghost" color="primary">
              Ghost
            </Button>
            <Button variant="ghost" color="secondary">
              Ghost
            </Button>
            <Button variant="ghost" color="success">
              Ghost
            </Button>
          </DemoBox>
        </SubSection>

        <SubSection title="Shadow">
          <DemoBox className="flex flex-wrap gap-4">
            <Button variant="shadow" color="primary">
              Shadow
            </Button>
            <Button variant="shadow" color="secondary">
              Shadow
            </Button>
            <Button variant="shadow" color="success">
              Shadow
            </Button>
          </DemoBox>
        </SubSection>

        <SubSection title="Faded">
          <DemoBox className="flex flex-wrap gap-4">
            <Button variant="faded" color="primary">
              Faded
            </Button>
            <Button variant="faded" color="secondary">
              Faded
            </Button>
            <Button variant="faded" color="success">
              Faded
            </Button>
          </DemoBox>
        </SubSection>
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

      <Section title="API Reference">
        <PropTable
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
