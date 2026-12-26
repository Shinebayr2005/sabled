import { useState } from "react";
import { Checkbox, CheckboxGroup } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section, SubSection } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const heart = (
  <svg viewBox="0 0 16 16" fill="currentColor">
    <path d="M8 14 2.4 8.3a3.6 3.6 0 0 1 5.1-5.1l.5.5.5-.5a3.6 3.6 0 0 1 5.1 5.1z" />
  </svg>
);

const Icons = () => (
  <CheckboxGroup label="Favorites" icon={heart} color="danger" defaultValue={["tea"]}>
    <Checkbox value="tea" label="Tea" />
    <Checkbox value="coffee" label="Coffee" />
  </CheckboxGroup>
);
const IconsCode = `const heart = (
  <svg viewBox="0 0 16 16" fill="currentColor">
    <path d="M8 14 2.4 8.3a3.6 3.6 0 0 1 5.1-5.1l.5.5.5-.5a3.6 3.6 0 0 1 5.1 5.1z" />
  </svg>
);

const Icons = () => (
  <CheckboxGroup label="Favorites" icon={heart} color="danger" defaultValue={["tea"]}>
    <Checkbox value="tea" label="Tea" />
    <Checkbox value="coffee" label="Coffee" />
  </CheckboxGroup>
);`;

const CheckboxDocs = () => {
  const [checked, setChecked] = useState(false);

  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Checkbox"
          component={Checkbox as never}
          include={["color", "size", "indeterminate", "invalid", "disabled"]}
          children="Accept the terms"
        />
      </Section>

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
            code={`<Checkbox invalid errorMessage="This field is required" label="With error" />`}
          >
            <Checkbox invalid errorMessage="This field is required" label="With error" />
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

      <Section title="Group">
        <p className="leading-relaxed text-ink-muted">
          <Tx
            mn={
              <>
                <code>CheckboxGroup</code> хэд хэдэн сонголтоос бүрдэх нэг хариултыг агуулна. Утга
                нь чагтлагдсан <code>value</code>-уудын жагсаалт бөгөөд label, name, color, disabled
                эсвэл invalid төлөвөө доторх checkbox-уудтай хуваалцана.
              </>
            }
          >
            <code>CheckboxGroup</code> holds one answer made of several options. Its value is the
            list of checked <code>value</code>s, and it shares its label, name, color and disabled
            or invalid state with the checkboxes inside.
          </Tx>
        </p>
        <Example
          className="grid gap-8 sm:grid-cols-2"
          code={`<CheckboxGroup
  label="Notify me about"
  description="We'll never send more than one email a day."
  defaultValue={["mentions"]}
  onChange={setTopics}
>
  <Checkbox value="mentions" label="Mentions" />
  <Checkbox value="replies" label="Replies" />
  <Checkbox value="releases" label="New releases" />
</CheckboxGroup>

<CheckboxGroup label="Days" orientation="horizontal" invalid errorMessage="Pick at least one day">
  …
</CheckboxGroup>`}
        >
          <CheckboxGroup
            label="Notify me about"
            description="We'll never send more than one email a day."
            defaultValue={["mentions"]}
          >
            <Checkbox value="mentions" label="Mentions" />
            <Checkbox value="replies" label="Replies" />
            <Checkbox value="releases" label="New releases" />
          </CheckboxGroup>
          <CheckboxGroup
            label="Days"
            orientation="horizontal"
            invalid
            errorMessage="Pick at least one day"
          >
            <Checkbox value="mon" label="Mon" />
            <Checkbox value="tue" label="Tue" />
            <Checkbox value="wed" label="Wed" />
          </CheckboxGroup>
        </Example>
      </Section>

      <Section title="Custom icon">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                <code>icon</code> сонгосон тэмдгийг, <code>indeterminateIcon</code> зураасыг солино.
                Бүлэгт өгвөл бүх checkbox-д үйлчилнэ.
              </>
            }
          >
            <code>icon</code> replaces the check mark and <code>indeterminateIcon</code> the dash.
            On a group, <code>icon</code> applies to every checkbox.
          </Tx>
        </p>
        <Example className="max-w-md" code={IconsCode}>
          <Icons />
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
              name: "invalid",
              type: "boolean",
              default: "false",
              description: "Shows error styling",
            },
            {
              name: "description",
              type: "string",
              default: "-",
              description: "Helper text below checkbox",
            },
            {
              name: "errorMessage",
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
        <PropTable of="CheckboxGroup" />
      </Section>
    </div>
  );
};

export default CheckboxDocs;
