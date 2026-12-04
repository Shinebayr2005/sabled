import { Textarea } from "sabled";
import { CodeBlock, DemoBox, PropTable, Section, SubSection } from "../../components/DocComponents";

const TextareaDocs = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Textarea</h1>
        <p className="text-xl text-gray-600">Textarea component for multi-line text input.</p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { Textarea } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox className="space-y-4 max-w-md">
          <Textarea placeholder="Enter your message..." />
          <Textarea label="Description" placeholder="Write a description..." />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Textarea placeholder="Enter your message..." />
<Textarea label="Description" placeholder="Write a description..." />`}
          />
        </div>
      </Section>

      <Section title="Variants">
        <DemoBox className="space-y-4 max-w-md">
          <Textarea variant="flat" label="Flat" placeholder="Flat variant" />
          <Textarea variant="bordered" label="Bordered" placeholder="Bordered variant" />
          <Textarea variant="faded" label="Faded" placeholder="Faded variant" />
          <Textarea variant="underlined" label="Underlined" placeholder="Underlined variant" />
        </DemoBox>
      </Section>

      <Section title="Sizes">
        <DemoBox className="space-y-4 max-w-md">
          <Textarea size="sm" label="Small" placeholder="Small textarea" />
          <Textarea size="md" label="Medium" placeholder="Medium textarea" />
          <Textarea size="lg" label="Large" placeholder="Large textarea" />
        </DemoBox>
      </Section>

      <Section title="States">
        <SubSection title="Required">
          <DemoBox className="max-w-md">
            <Textarea label="Bio" isRequired placeholder="Tell us about yourself" />
          </DemoBox>
        </SubSection>

        <SubSection title="Disabled">
          <DemoBox className="max-w-md">
            <Textarea label="Disabled" isDisabled placeholder="Cannot edit" />
          </DemoBox>
        </SubSection>

        <SubSection title="Invalid">
          <DemoBox className="max-w-md">
            <Textarea
              label="Comment"
              isInvalid
              errorMessage="Comment must be at least 10 characters"
              placeholder="Enter your comment"
            />
          </DemoBox>
        </SubSection>
      </Section>

      <Section title="Rows">
        <DemoBox className="space-y-4 max-w-md">
          <Textarea label="3 Rows" rows={3} placeholder="3 rows textarea" />
          <Textarea label="6 Rows" rows={6} placeholder="6 rows textarea" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Textarea rows={3} placeholder="3 rows" />
<Textarea rows={6} placeholder="6 rows" />`}
          />
        </div>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Textarea"
          props={[
            {
              name: "variant",
              type: '"flat" | "faded" | "bordered" | "underlined"',
              default: '"flat"',
              description: "The visual style",
            },
            {
              name: "color",
              type: '"default" | "primary" | "secondary" | "success" | "warning" | "danger"',
              default: '"default"',
              description: "The color scheme",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "The size of the textarea",
            },
            { name: "label", type: "string", default: "-", description: "The label text" },
            { name: "description", type: "string", default: "-", description: "Helper text below" },
            {
              name: "errorMessage",
              type: "string",
              default: "-",
              description: "Error message to display",
            },
            {
              name: "isInvalid",
              type: "boolean",
              default: "false",
              description: "Shows error state",
            },
            {
              name: "isRequired",
              type: "boolean",
              default: "false",
              description: "Marks as required",
            },
            {
              name: "isDisabled",
              type: "boolean",
              default: "false",
              description: "Disables the textarea",
            },
            { name: "rows", type: "number", default: "3", description: "Number of visible rows" },
            {
              name: "maxLength",
              type: "number",
              default: "-",
              description: "Maximum character limit",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default TextareaDocs;
