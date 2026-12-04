import { useState } from "react";
import { Radio, RadioGroup } from "sabled";
import { CodeBlock, DemoBox, PropTable, Section, SubSection } from "../../components/DocComponents";

const RadioDocs = () => {
  const [selected, setSelected] = useState("react");

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Radio</h1>
        <p className="text-xl text-gray-600">
          Radio buttons allow users to select a single option from a list.
        </p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { Radio, RadioGroup } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox>
          <RadioGroup label="Select your favorite framework">
            <Radio value="react">React</Radio>
            <Radio value="vue">Vue</Radio>
            <Radio value="angular">Angular</Radio>
          </RadioGroup>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<RadioGroup label="Select your favorite framework">
  <Radio value="react">React</Radio>
  <Radio value="vue">Vue</Radio>
  <Radio value="angular">Angular</Radio>
</RadioGroup>`}
          />
        </div>
      </Section>

      <Section title="Colors">
        <DemoBox className="space-y-4">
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
        </DemoBox>
      </Section>

      <Section title="Sizes">
        <DemoBox className="space-y-4">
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
        </DemoBox>
      </Section>

      <Section title="Orientation">
        <SubSection title="Horizontal">
          <DemoBox>
            <RadioGroup orientation="horizontal" label="Select an option">
              <Radio value="1">Option 1</Radio>
              <Radio value="2">Option 2</Radio>
              <Radio value="3">Option 3</Radio>
            </RadioGroup>
          </DemoBox>
        </SubSection>

        <SubSection title="Vertical">
          <DemoBox>
            <RadioGroup orientation="vertical" label="Select an option">
              <Radio value="1">Option 1</Radio>
              <Radio value="2">Option 2</Radio>
              <Radio value="3">Option 3</Radio>
            </RadioGroup>
          </DemoBox>
        </SubSection>
      </Section>

      <Section title="Controlled">
        <DemoBox>
          <RadioGroup value={selected} onChange={setSelected} label={`Selected: ${selected}`}>
            <Radio value="react">React</Radio>
            <Radio value="vue">Vue</Radio>
            <Radio value="angular">Angular</Radio>
          </RadioGroup>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`const [selected, setSelected] = useState('react');

<RadioGroup 
  value={selected} 
  onChange={setSelected}
>
  <Radio value="react">React</Radio>
  <Radio value="vue">Vue</Radio>
  <Radio value="angular">Angular</Radio>
</RadioGroup>`}
          />
        </div>
      </Section>

      <Section title="Disabled">
        <DemoBox>
          <RadioGroup label="Disabled options">
            <Radio value="1">Enabled option</Radio>
            <Radio value="2" isDisabled>
              Disabled option
            </Radio>
            <Radio value="3">Another enabled</Radio>
          </RadioGroup>
        </DemoBox>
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
