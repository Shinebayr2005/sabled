import { useState } from "react";
import { Checkbox } from "sabled";
import { Example, PropTable, Section, SubSection } from "../../components/DocComponents";

const CheckboxDocs = () => {
  const [checked, setChecked] = useState(false);

  return (
    <div>
      <Section title="Basic Usage">
        <Example
          className="space-y-4"
          code={`<Checkbox label="Default checkbox" />
<Checkbox label="Checked by default" defaultChecked />`}
        >
          <Checkbox label="Default checkbox" />
          <Checkbox label="Checked by default" defaultChecked />
        </Example>
      </Section>

      <Section title="Colors">
        <Example
          className="space-y-3"
          code={`<Checkbox color="default" defaultChecked label="Default" />
<Checkbox color="primary" defaultChecked label="Primary" />
<Checkbox color="success" defaultChecked label="Success" />
<Checkbox color="danger" defaultChecked label="Danger" />`}
        >
          <Checkbox color="default" defaultChecked label="Default" />
          <Checkbox color="primary" defaultChecked label="Primary" />
          <Checkbox color="success" defaultChecked label="Success" />
          <Checkbox color="danger" defaultChecked label="Danger" />
        </Example>
      </Section>

      <Section title="Sizes">
        <Example
          className="space-y-3"
          code={`<Checkbox size="sm" label="Small" />
<Checkbox size="md" label="Medium" />
<Checkbox size="lg" label="Large" />`}
        >
          <Checkbox size="sm" label="Small" />
          <Checkbox size="md" label="Medium" />
          <Checkbox size="lg" label="Large" />
        </Example>
      </Section>

      <Section title="States">
        <SubSection title="Disabled">
          <Example
            className="space-y-3"
            code={`<Checkbox disabled label="Disabled unchecked" />
<Checkbox disabled defaultChecked label="Disabled checked" />`}
          >
            <Checkbox disabled label="Disabled unchecked" />
            <Checkbox disabled defaultChecked label="Disabled checked" />
          </Example>
        </SubSection>

        <SubSection title="Indeterminate">
          <Example
            className="space-y-3"
            code={`<Checkbox indeterminate label="Indeterminate state" />`}
          >
            <Checkbox indeterminate label="Indeterminate state" />
          </Example>
        </SubSection>

        <SubSection title="Error State">
          <Example
            className="space-y-3"
            code={`<Checkbox error errorText="This field is required" label="With error" />`}
          >
            <Checkbox error errorText="This field is required" label="With error" />
          </Example>
        </SubSection>
      </Section>

      <Section title="Controlled">
        <Example
          className="space-y-4"
          code={`const [checked, setChecked] = useState(false);

<Checkbox 
  checked={checked} 
  onChange={(e) => setChecked(e.target.checked)}
  label="Controlled checkbox"
/>`}
        >
          <Checkbox
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            label={`Controlled checkbox (checked: ${checked ? "true" : "false"})`}
          />
        </Example>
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
