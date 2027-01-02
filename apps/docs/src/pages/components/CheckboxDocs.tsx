import { useState } from "react";
import { Checkbox, CheckboxGroup } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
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

      <Section title="Colors and sizes">
        <Example
          className="flex flex-col gap-4"
          code={`<Checkbox color="success" label="Success" />
<Checkbox size="sm" label="Small" />
<Checkbox size="lg" label="Large" />`}
        >
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {(["default", "primary", "success", "danger"] as const).map((c) => (
              <Checkbox key={c} color={c} defaultChecked label={c} />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {(["sm", "md", "lg"] as const).map((s) => (
              <Checkbox key={s} size={s} label={s} />
            ))}
          </div>
        </Example>
      </Section>

      <Section title="States">
        <Example
          className="space-y-3"
          code={`<Checkbox disabled label="Disabled" />
<Checkbox indeterminate label="Some are chosen" />
<Checkbox invalid errorMessage="This field is required" label="With error" />`}
        >
          <Checkbox disabled label="Disabled" />
          <Checkbox disabled defaultChecked label="Disabled, checked" />
          <Checkbox indeterminate label="Some are chosen" />
          <Checkbox invalid errorMessage="This field is required" label="With error" />
        </Example>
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
