import { useState } from "react";
import { Radio, RadioGroup } from "sabled";
import { Example, PropTable, Section, SubSection } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";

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
            { name: "isDisabled", kind: "boolean", fallback: false },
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

      <Section title="Colors">
        <Example
          className="space-y-4"
          code={`<RadioGroup defaultValue="default">
  <Radio value="default" color="default">
    Default
  </Radio>
  <Radio value="primary" color="primary">
    Primary
  </Radio>
  <Radio value="secondary" color="secondary">
    Secondary
  </Radio>
  <Radio value="success" color="success">
    Success
  </Radio>
  <Radio value="warning" color="warning">
    Warning
  </Radio>
  <Radio value="danger" color="danger">
    Danger
  </Radio>
</RadioGroup>`}
        >
          <RadioGroup defaultValue="default">
            <Radio value="default" color="default">
              Default
            </Radio>
            <Radio value="primary" color="primary">
              Primary
            </Radio>
            <Radio value="secondary" color="secondary">
              Secondary
            </Radio>
            <Radio value="success" color="success">
              Success
            </Radio>
            <Radio value="warning" color="warning">
              Warning
            </Radio>
            <Radio value="danger" color="danger">
              Danger
            </Radio>
          </RadioGroup>
        </Example>
      </Section>

      <Section title="Sizes">
        <Example
          className="space-y-4"
          code={`<RadioGroup>
  <Radio value="sm" size="sm">
    Small
  </Radio>
  <Radio value="md" size="md">
    Medium
  </Radio>
  <Radio value="lg" size="lg">
    Large
  </Radio>
</RadioGroup>`}
        >
          <RadioGroup>
            <Radio value="sm" size="sm">
              Small
            </Radio>
            <Radio value="md" size="md">
              Medium
            </Radio>
            <Radio value="lg" size="lg">
              Large
            </Radio>
          </RadioGroup>
        </Example>
      </Section>

      <Section title="Orientation">
        <SubSection title="Horizontal">
          <Example
            code={`<RadioGroup orientation="horizontal" label="Select an option">
  <Radio value="1">Option 1</Radio>
  <Radio value="2">Option 2</Radio>
  <Radio value="3">Option 3</Radio>
</RadioGroup>`}
          >
            <RadioGroup orientation="horizontal" label="Select an option">
              <Radio value="1">Option 1</Radio>
              <Radio value="2">Option 2</Radio>
              <Radio value="3">Option 3</Radio>
            </RadioGroup>
          </Example>
        </SubSection>

        <SubSection title="Vertical">
          <Example
            code={`<RadioGroup orientation="vertical" label="Select an option">
  <Radio value="1">Option 1</Radio>
  <Radio value="2">Option 2</Radio>
  <Radio value="3">Option 3</Radio>
</RadioGroup>`}
          >
            <RadioGroup orientation="vertical" label="Select an option">
              <Radio value="1">Option 1</Radio>
              <Radio value="2">Option 2</Radio>
              <Radio value="3">Option 3</Radio>
            </RadioGroup>
          </Example>
        </SubSection>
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

      <Section title="Disabled">
        <Example
          code={`<RadioGroup label="Disabled options">
  <Radio value="1">Enabled option</Radio>
  <Radio value="2" isDisabled>
    Disabled option
  </Radio>
  <Radio value="3">Another enabled</Radio>
</RadioGroup>`}
        >
          <RadioGroup label="Disabled options">
            <Radio value="1">Enabled option</Radio>
            <Radio value="2" isDisabled>
              Disabled option
            </Radio>
            <Radio value="3">Another enabled</Radio>
          </RadioGroup>
        </Example>
      </Section>

      <Section title="RadioGroup API">
        <PropTable
          of="RadioGroup"
          props={[
            { name: "label", type: "string", default: "-", description: "Group label" },
            { name: "value", type: "string", default: "-", description: "Controlled value" },
            {
              name: "defaultValue",
              type: "string",
              default: "-",
              description: "Default selected value",
            },
            {
              name: "onChange",
              type: "(value: string) => void",
              default: "-",
              description: "Called when selection changes",
            },
            {
              name: "orientation",
              type: '"horizontal" | "vertical"',
              default: '"vertical"',
              description: "Layout direction",
            },
            {
              name: "isDisabled",
              type: "boolean",
              default: "false",
              description: "Disables all radios",
            },
          ]}
        />
      </Section>

      <Section title="Radio API">
        <PropTable
          of="Radio"
          props={[
            { name: "value", type: "string", default: "-", description: "The value of the radio" },
            { name: "children", type: "ReactNode", default: "-", description: "Label content" },
            {
              name: "color",
              type: '"default" | "primary" | "secondary" | "success" | "warning" | "danger"',
              default: '"primary"',
              description: "The color scheme",
            },
            { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "The size" },
            {
              name: "isDisabled",
              type: "boolean",
              default: "false",
              description: "Disables the radio",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default RadioDocs;
