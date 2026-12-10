import { Input } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section, SubSection } from "../../components/DocComponents";

const InputDocs = () => {
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Input"
          component={Input as never}
          include={[
            "variant",
            "color",
            "size",
            "radius",
            "label",
            "description",
            "errorMessage",
            "invalid",
            "disabled",
            "readOnly",
            "required",
            "clearable",
          ]}
          initial={{ label: "Email" }}
          fixedProps={{ placeholder: "you@example.com" }}
          fixedCode={['placeholder="you@example.com"']}
          frame={(node) => <div className="w-full max-w-xs">{node}</div>}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          className="space-y-4 max-w-md"
          code={`<Input placeholder="Enter text..." />
<Input label="Email" placeholder="Enter your email" />
<Input 
  label="With description" 
  description="We'll never share your email" 
  placeholder="Enter email" 
/>`}
        >
          <Input placeholder="Enter text..." />
          <Input label="Email" placeholder="Enter your email" />
          <Input
            label="With description"
            description="We'll never share your email"
            placeholder="Enter email"
          />
        </Example>
      </Section>

      <Section title="Variants">
        <Example
          className="space-y-4 max-w-md"
          code={`<Input variant="filled" label="Filled" />
<Input variant="outlined" label="Outlined" />
<Input variant="faded" label="Faded" />
<Input variant="underlined" label="Underlined" />
<Input variant="borderless" label="Borderless" />`}
        >
          <Input variant="filled" label="Filled" placeholder="Filled variant" />
          <Input variant="outlined" label="Outlined" placeholder="Outlined variant" />
          <Input variant="faded" label="Faded" placeholder="Faded variant" />
          <Input variant="underlined" label="Underlined" placeholder="Underlined variant" />
          <Input variant="borderless" label="Borderless" placeholder="Borderless variant" />
        </Example>
      </Section>

      <Section title="Colors">
        <Example
          className="space-y-4 max-w-md"
          code={`<Input color="primary" label="Primary" />
<Input color="secondary" label="Secondary" />
<Input color="success" label="Success" />
<Input color="warning" label="Warning" />
<Input color="danger" label="Danger" />`}
        >
          <Input color="default" label="Default" placeholder="Default color" />
          <Input color="primary" label="Primary" placeholder="Primary color" />
          <Input color="secondary" label="Secondary" placeholder="Secondary color" />
          <Input color="success" label="Success" placeholder="Success color" />
          <Input color="warning" label="Warning" placeholder="Warning color" />
          <Input color="danger" label="Danger" placeholder="Danger color" />
        </Example>
      </Section>

      <Section title="Sizes">
        <Example
          className="space-y-4 max-w-md"
          code={`<Input size="sm" label="Small" placeholder="Small size" />
<Input size="md" label="Medium" placeholder="Medium size" />
<Input size="lg" label="Large" placeholder="Large size" />`}
        >
          <Input size="sm" label="Small" placeholder="Small size" />
          <Input size="md" label="Medium" placeholder="Medium size" />
          <Input size="lg" label="Large" placeholder="Large size" />
        </Example>
      </Section>

      <Section title="States">
        <SubSection title="Required">
          <Example
            className="max-w-md"
            code={`<Input label="Required Field" required placeholder="This field is required" />`}
          >
            <Input label="Required Field" required placeholder="This field is required" />
          </Example>
        </SubSection>

        <SubSection title="Disabled">
          <Example
            className="max-w-md"
            code={`<Input label="Disabled" disabled placeholder="This input is disabled" />`}
          >
            <Input label="Disabled" disabled placeholder="This input is disabled" />
          </Example>
        </SubSection>

        <SubSection title="Read Only">
          <Example
            className="max-w-md"
            code={`<Input label="Read Only" readOnly value="This value cannot be changed" />`}
          >
            <Input label="Read Only" readOnly value="This value cannot be changed" />
          </Example>
        </SubSection>

        <SubSection title="Invalid">
          <Example
            className="max-w-md"
            code={`<Input
  label="Email"
  invalid
  errorMessage="Please enter a valid email address"
  placeholder="Invalid input"
/>`}
          >
            <Input
              label="Email"
              invalid
              errorMessage="Please enter a valid email address"
              placeholder="Invalid input"
            />
          </Example>
        </SubSection>
      </Section>

      <Section title="With Icons">
        <Example
          className="space-y-4 max-w-md"
          code={`<Input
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
/>`}
        >
          <Input
            label="Search"
            placeholder="Search..."
            startContent={
              <svg
                className="w-4 h-4 text-ink-faint"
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
            startContent={<span className="text-ink-muted text-sm">https://</span>}
            endContent={<span className="text-ink-muted text-sm">.com</span>}
          />
        </Example>
      </Section>

      <Section title="Clearable">
        <Example className="max-w-md" code={`<Input label="Clearable Input" clearable />`}>
          <Input
            label="Clearable Input"
            placeholder="Type something..."
            clearable
            defaultValue="Clear me!"
          />
        </Example>
      </Section>

      <Section title="Password">
        <Example
          className="max-w-sm"
          code={`<Input type="password" label="Password" />
{/* hide the eye button: showPasswordToggle={false} */}`}
        >
          <Input type="password" label="Password" defaultValue="hunter2" />
        </Example>
      </Section>

      <Section title="Character Count">
        <Example
          className="max-w-sm"
          code={`<Input label="Username" maxLength={20} showCharCount />`}
        >
          <Input label="Username" maxLength={20} showCharCount defaultValue="sabled" />
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Input"
          props={[
            {
              name: "variant",
              type: '"filled" | "faded" | "outlined" | "underlined"',
              default: '"filled"',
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
              name: "invalid",
              type: "boolean",
              default: "false",
              description: "Shows error state",
            },
            {
              name: "required",
              type: "boolean",
              default: "false",
              description: "Marks field as required",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Disables the input",
            },
            {
              name: "readOnly",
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
