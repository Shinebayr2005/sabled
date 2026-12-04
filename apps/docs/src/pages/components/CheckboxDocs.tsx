import { useState } from "react";
import { Checkbox } from "sabled";
import { CodeBlock, DemoBox, PropTable, Section, SubSection } from "../../components/DocComponents";

const CheckboxDocs = () => {
  const [checked, setChecked] = useState(false);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Checkbox</h1>
        <p className="text-xl text-gray-600">Checkbox component for boolean selections.</p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { Checkbox } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox className="space-y-4">
          <Checkbox label="Default checkbox" />
          <Checkbox label="Checked by default" defaultChecked />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Checkbox label="Default checkbox" />
<Checkbox label="Checked by default" defaultChecked />`}
          />
        </div>
      </Section>

      <Section title="Colors">
        <DemoBox className="space-y-3">
          <Checkbox color="default" defaultChecked label="Default" />
          <Checkbox color="primary" defaultChecked label="Primary" />
          <Checkbox color="success" defaultChecked label="Success" />
          <Checkbox color="danger" defaultChecked label="Danger" />
        </DemoBox>
      </Section>

      <Section title="Sizes">
        <DemoBox className="space-y-3">
          <Checkbox size="sm" label="Small" />
          <Checkbox size="md" label="Medium" />
          <Checkbox size="lg" label="Large" />
        </DemoBox>
      </Section>

      <Section title="States">
        <SubSection title="Disabled">
          <DemoBox className="space-y-3">
            <Checkbox disabled label="Disabled unchecked" />
            <Checkbox disabled defaultChecked label="Disabled checked" />
          </DemoBox>
        </SubSection>

        <SubSection title="Indeterminate">
          <DemoBox className="space-y-3">
            <Checkbox indeterminate label="Indeterminate state" />
          </DemoBox>
        </SubSection>

        <SubSection title="Error State">
          <DemoBox className="space-y-3">
            <Checkbox error errorText="This field is required" label="With error" />
          </DemoBox>
        </SubSection>
      </Section>

      <Section title="Controlled">
        <DemoBox className="space-y-4">
          <Checkbox
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            label={`Controlled checkbox (checked: ${checked ? "true" : "false"})`}
          />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`const [checked, setChecked] = useState(false);

<Checkbox 
  checked={checked} 
  onChange={(e) => setChecked(e.target.checked)}
  label="Controlled checkbox"
/>`}
          />
        </div>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Checkbox"
          props={[
            {
              name: "label",
              type: "string",
              default: "-",
              description: "Label text for the checkbox",
            },
            {
              name: "color",
              type: '"default" | "primary" | "danger" | "success"',
              default: '"primary"',
              description: "The color scheme",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "The size of the checkbox",
            },
            {
              name: "checked",
              type: "boolean",
              default: "-",
              description: "Controlled checked state",
            },
            {
              name: "defaultChecked",
              type: "boolean",
              default: "false",
              description: "Default checked state",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Disables the checkbox",
            },
            {
              name: "indeterminate",
              type: "boolean",
              default: "false",
              description: "Shows indeterminate state",
            },
            {
              name: "error",
              type: "boolean",
              default: "false",
              description: "Shows error styling",
            },
            {
              name: "helperText",
              type: "string",
              default: "-",
              description: "Helper text below checkbox",
            },
            {
              name: "errorText",
              type: "string",
              default: "-",
              description: "Error message to display",
            },
            {
              name: "onChange",
              type: "(event) => void",
              default: "-",
              description: "Called when value changes",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default CheckboxDocs;
