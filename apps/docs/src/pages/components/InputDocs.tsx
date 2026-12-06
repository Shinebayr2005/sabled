import { Input } from "sabled";
import { CodeBlock, DemoBox, PropTable, Section, SubSection } from "../../components/DocComponents";

const InputDocs = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Input</h1>
        <p className="text-xl text-gray-600">
          Input component for capturing user text input with various styles and states.
        </p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { Input } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox className="space-y-4 max-w-md">
          <Input placeholder="Enter text..." />
          <Input label="Email" placeholder="Enter your email" />
          <Input
            label="With description"
            description="We'll never share your email"
            placeholder="Enter email"
          />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Input placeholder="Enter text..." />
<Input label="Email" placeholder="Enter your email" />
<Input 
  label="With description" 
  description="We'll never share your email" 
  placeholder="Enter email" 
/>`}
          />
        </div>
      </Section>

      <Section title="Variants">
        <DemoBox className="space-y-4 max-w-md">
          <Input variant="flat" label="Flat" placeholder="Flat variant" />
          <Input variant="bordered" label="Bordered" placeholder="Bordered variant" />
          <Input variant="faded" label="Faded" placeholder="Faded variant" />
          <Input variant="underlined" label="Underlined" placeholder="Underlined variant" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Input variant="flat" label="Flat" />
<Input variant="bordered" label="Bordered" />
<Input variant="faded" label="Faded" />
<Input variant="underlined" label="Underlined" />`}
          />
        </div>
      </Section>

      <Section title="Colors">
        <DemoBox className="space-y-4 max-w-md">
          <Input color="default" label="Default" placeholder="Default color" />
          <Input color="primary" label="Primary" placeholder="Primary color" />
          <Input color="secondary" label="Secondary" placeholder="Secondary color" />
          <Input color="success" label="Success" placeholder="Success color" />
          <Input color="warning" label="Warning" placeholder="Warning color" />
          <Input color="danger" label="Danger" placeholder="Danger color" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Input color="primary" label="Primary" />
<Input color="secondary" label="Secondary" />
<Input color="success" label="Success" />
<Input color="warning" label="Warning" />
<Input color="danger" label="Danger" />`}
          />
        </div>
      </Section>

      <Section title="Sizes">
        <DemoBox className="space-y-4 max-w-md">
          <Input size="sm" label="Small" placeholder="Small size" />
          <Input size="md" label="Medium" placeholder="Medium size" />
          <Input size="lg" label="Large" placeholder="Large size" />
        </DemoBox>
      </Section>

      <Section title="States">
        <SubSection title="Required">
          <DemoBox className="max-w-md">
            <Input label="Required Field" isRequired placeholder="This field is required" />
          </DemoBox>
        </SubSection>

        <SubSection title="Disabled">
          <DemoBox className="max-w-md">
            <Input label="Disabled" isDisabled placeholder="This input is disabled" />
          </DemoBox>
        </SubSection>

        <SubSection title="Read Only">
          <DemoBox className="max-w-md">
            <Input label="Read Only" isReadOnly value="This value cannot be changed" />
          </DemoBox>
        </SubSection>

        <SubSection title="Invalid">
          <DemoBox className="max-w-md">
            <Input
              label="Email"
              isInvalid
              errorMessage="Please enter a valid email address"
              placeholder="Invalid input"
            />
          </DemoBox>
        </SubSection>
      </Section>

      <Section title="With Icons">
        <DemoBox className="space-y-4 max-w-md">
          <Input
            label="Search"
            placeholder="Search..."
            startContent={
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            }
          />
          <Input
            label="Website"
            placeholder="example.com"
            startContent={<span className="text-gray-600 text-sm">https://</span>}
            endContent={<span className="text-gray-600 text-sm">.com</span>}
          />
        </DemoBox>
      </Section>

      <Section title="Clearable">
        <DemoBox className="max-w-md">
          <Input
            label="Clearable Input"
            placeholder="Type something..."
            clearable
            defaultValue="Clear me!"
          />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock code={`<Input label="Clearable Input" clearable />`} />
        </div>
      </Section>

      <Section title="Password">
        <DemoBox className="max-w-sm">
          <Input type="password" label="Password" defaultValue="hunter2" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Input type="password" label="Password" />
{/* hide the eye button: showPasswordToggle={false} */}`}
          />
        </div>
      </Section>

      <Section title="Character Count">
        <DemoBox className="max-w-sm">
          <Input label="Username" maxLength={20} showCharCount defaultValue="sabled" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock code={`<Input label="Username" maxLength={20} showCharCount />`} />
        </div>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Input"
          props={[
            {
              name: "variant",
              type: '"flat" | "faded" | "bordered" | "underlined"',
              default: '"flat"',
              description: "The visual style of the input",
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
              description: "The size of the input",
            },
            {
              name: "radius",
              type: '"none" | "sm" | "md" | "lg" | "full"',
              default: '"md"',
              description: "The border radius",
            },
            { name: "label", type: "string", default: "-", description: "The label text" },
            {
              name: "description",
              type: "string",
              default: "-",
              description: "Helper text below the input",
            },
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
              description: "Marks field as required",
            },
            {
              name: "isDisabled",
              type: "boolean",
              default: "false",
              description: "Disables the input",
            },
            {
              name: "isReadOnly",
              type: "boolean",
              default: "false",
              description: "Makes input read-only",
            },
            {
              name: "clearable",
              type: "boolean",
              default: "false",
              description: "Shows clear button when input has value",
            },
            {
              name: "startContent",
              type: "ReactNode",
              default: "-",
              description: "Content before the input",
            },
            {
              name: "endContent",
              type: "ReactNode",
              default: "-",
              description: "Content after the input",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default InputDocs;
