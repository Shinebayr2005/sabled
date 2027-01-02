import { useState } from "react";
import { Radio, RadioGroup } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";
import { Playground } from "../../components/Playground";

const check = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2.5}>
    <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Icons = () => (
  <RadioGroup label="Plan" icon={check} defaultValue="team">
    <Radio value="solo">Solo</Radio>
    <Radio value="team">Team</Radio>
  </RadioGroup>
);
const IconsCode = `const check = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2.5}>
    <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Icons = () => (
  <RadioGroup label="Plan" icon={check} defaultValue="team">
    <Radio value="solo">Solo</Radio>
    <Radio value="team">Team</Radio>
  </RadioGroup>
);`;

const RadioDocs = () => {
  const [selected, setSelected] = useState("react");

  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Radio"
          tag="RadioGroup"
          component={RadioGroup as never}
          include={["color", "size", "variant"]}
          extraControls={[
            {
              name: "orientation",
              kind: "enum",
              options: ["vertical", "horizontal"],
              fallback: "vertical",
            },
            { name: "disabled", kind: "boolean", fallback: false },
          ]}
          fixedProps={{
            label: "Plan",
            defaultValue: "pro",
            options: ["Free", "Pro", "Team"].map((l) => ({ label: l, value: l.toLowerCase() })),
          }}
          fixedCode={['label="Plan"', "options={plans}"]}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          code={`<RadioGroup label="Select your favorite framework">
  <Radio value="react">React</Radio>
  <Radio value="vue">Vue</Radio>
  <Radio value="angular">Angular</Radio>
</RadioGroup>`}
        >
          <RadioGroup label="Select your favorite framework">
            <Radio value="react">React</Radio>
            <Radio value="vue">Vue</Radio>
            <Radio value="angular">Angular</Radio>
          </RadioGroup>
        </Example>
      </Section>

      <Section title="Colors and sizes">
        <Example
          className="flex flex-col gap-4"
          code={`<RadioGroup color="success">…</RadioGroup>
<Radio value="sm" size="sm">Small</Radio>`}
        >
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {(["default", "primary", "secondary", "success", "warning", "danger"] as const).map(
              (color) => (
                <RadioGroup
                  key={color}
                  aria-label={color}
                  color={color}
                  defaultValue="on"
                  className="w-auto"
                >
                  <Radio value="on">{color}</Radio>
                </RadioGroup>
              ),
            )}
          </div>
          <RadioGroup aria-label="Size" orientation="horizontal">
            {(["sm", "md", "lg"] as const).map((s) => (
              <Radio key={s} value={s} size={s}>
                {s}
              </Radio>
            ))}
          </RadioGroup>
        </Example>
      </Section>

      <Section title="Horizontal, and a disabled option">
        <Example
          code={`<RadioGroup orientation="horizontal" label="Delivery">
  <Radio value="post">Post</Radio>
  <Radio value="courier">Courier</Radio>
  <Radio value="pickup" disabled>Pickup</Radio>
</RadioGroup>`}
        >
          <RadioGroup orientation="horizontal" label="Delivery">
            <Radio value="post">Post</Radio>
            <Radio value="courier">Courier</Radio>
            <Radio value="pickup" disabled>
              Pickup
            </Radio>
          </RadioGroup>
        </Example>
      </Section>

      <Section title="Controlled">
        <Example
          code={`const [selected, setSelected] = useState('react');

<RadioGroup 
  value={selected} 
  onChange={setSelected}
>
  <Radio value="react">React</Radio>
  <Radio value="vue">Vue</Radio>
  <Radio value="angular">Angular</Radio>
</RadioGroup>`}
        >
          <RadioGroup value={selected} onChange={setSelected} label={`Selected: ${selected}`}>
            <Radio value="react">React</Radio>
            <Radio value="vue">Vue</Radio>
            <Radio value="angular">Angular</Radio>
          </RadioGroup>
        </Example>
      </Section>

      <Section title="Custom icon">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                <code>icon</code> сонгосон radio-гийн цэгийг солино. Бүлэгт өгвөл бүх radio-д
                үйлчилнэ.
              </>
            }
          >
            <code>icon</code> replaces the dot of the chosen radio. On a group, it applies to every
            radio.
          </Tx>
        </p>
        <Example className="max-w-md" code={IconsCode}>
          <Icons />
        </Example>
      </Section>

      <Section title="RadioGroup API">
        <PropTable of="RadioGroup" />
      </Section>

      <Section title="Radio API">
        <PropTable
          of="Radio"
          props={[
            { name: "children", type: "ReactNode", default: "-", description: "Label content" },
          ]}
        />
      </Section>
    </div>
  );
};

export default RadioDocs;
