import { Select } from "sabled";
import { CodeBlock, DemoBox, PropTable, Section, SubSection } from "../../components/DocComponents";

const options = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "angular", label: "Angular" },
  { value: "svelte", label: "Svelte" },
  { value: "solid", label: "SolidJS" },
];

const optionsWithDesc = [
  {
    value: "react",
    label: "React",
    description: "A JavaScript library for building user interfaces",
  },
  { value: "vue", label: "Vue", description: "The Progressive JavaScript Framework" },
  {
    value: "angular",
    label: "Angular",
    description: "Platform for building mobile and desktop web apps",
  },
];

const SelectDocs = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Select</h1>
        <p className="text-xl text-gray-600">
          A dropdown select component with search, multiple selection, and customizable options.
        </p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { Select } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox className="space-y-4 max-w-md">
          <Select options={options} placeholder="Select a framework" aria-label="Framework" />
          <Select options={options} label="Framework" placeholder="Choose your framework" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'angular', label: 'Angular' },
];

<Select options={options} placeholder="Select a framework" aria-label="Framework" />
<Select options={options} label="Framework" />`}
          />
        </div>
      </Section>

      <Section title="Variants">
        <DemoBox className="space-y-4 max-w-md">
          <Select
            options={options}
            variant="outlined"
            label="Outlined"
            placeholder="Outlined variant"
          />
          <Select options={options} variant="filled" label="Filled" placeholder="Filled variant" />
          <Select
            options={options}
            variant="standard"
            label="Standard"
            placeholder="Standard variant"
          />
          <Select options={options} variant="ghost" label="Ghost" placeholder="Ghost variant" />
        </DemoBox>
      </Section>

      <Section title="Colors">
        <DemoBox className="space-y-4 max-w-md">
          <Select options={options} color="default" label="Default" placeholder="Default color" />
          <Select options={options} color="primary" label="Primary" placeholder="Primary color" />
          <Select options={options} color="success" label="Success" placeholder="Success color" />
          <Select options={options} color="danger" label="Danger" placeholder="Danger color" />
        </DemoBox>
      </Section>

      <Section title="Sizes">
        <DemoBox className="space-y-4 max-w-md">
          <Select options={options} size="sm" label="Small" placeholder="Small size" />
          <Select options={options} size="md" label="Medium" placeholder="Medium size" />
          <Select options={options} size="lg" label="Large" placeholder="Large size" />
        </DemoBox>
      </Section>

      <Section title="Features">
        <SubSection title="Searchable">
          <DemoBox className="max-w-md">
            <Select
              options={options}
              label="Searchable Select"
              searchable
              placeholder="Type to search..."
            />
          </DemoBox>
          <div className="mt-4">
            <CodeBlock
              code={`<Select options={options} searchable placeholder="Type to search..." />`}
            />
          </div>
        </SubSection>

        <SubSection title="Clearable">
          <DemoBox className="max-w-md">
            <Select options={options} label="Clearable Select" clearable defaultValue="react" />
          </DemoBox>
        </SubSection>

        <SubSection title="Multiple Selection">
          <DemoBox className="max-w-md">
            <Select
              options={options}
              label="Multiple Select"
              multiple
              placeholder="Select multiple frameworks"
            />
          </DemoBox>
          <div className="mt-4">
            <CodeBlock
              code={`<Select options={options} multiple placeholder="Select multiple..." />`}
            />
          </div>
        </SubSection>

        <SubSection title="With Descriptions">
          <DemoBox className="max-w-md">
            <Select
              options={optionsWithDesc}
              label="With Descriptions"
              placeholder="Select a framework"
            />
          </DemoBox>
        </SubSection>
      </Section>

      <Section title="States">
        <SubSection title="Disabled">
          <DemoBox className="max-w-md">
            <Select options={options} label="Disabled" disabled placeholder="Cannot select" />
          </DemoBox>
        </SubSection>

        <SubSection title="Error">
          <DemoBox className="max-w-md">
            <Select
              options={options}
              label="Framework"
              error
              errorText="Please select a framework"
              placeholder="Select a framework"
            />
          </DemoBox>
        </SubSection>

        <SubSection title="Loading">
          <DemoBox className="max-w-md">
            <Select options={options} label="Loading" loading placeholder="Loading options..." />
          </DemoBox>
        </SubSection>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Select"
          props={[
            {
              name: "options",
              type: "SelectOption[]",
              default: "[]",
              description: "Array of options to display",
            },
            {
              name: "value",
              type: "string | number | array",
              default: "-",
              description: "Controlled value",
            },
            {
              name: "defaultValue",
              type: "string | number | array",
              default: "-",
              description: "Default value",
            },
            {
              name: "onChange",
              type: "(value) => void",
              default: "-",
              description: "Called when selection changes",
            },
            {
              name: "variant",
              type: '"outlined" | "filled" | "standard" | "ghost"',
              default: '"outlined"',
              description: "Visual style",
            },
            {
              name: "color",
              type: '"default" | "primary" | "secondary" | "success" | "warning" | "danger"',
              default: '"default"',
              description: "Color scheme",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Size of the select",
            },
            { name: "label", type: "string", default: "-", description: "Label text" },
            {
              name: "placeholder",
              type: "string",
              default: '"Select..."',
              description: "Placeholder text",
            },
            {
              name: "searchable",
              type: "boolean",
              default: "false",
              description: "Enable search functionality",
            },
            {
              name: "clearable",
              type: "boolean",
              default: "false",
              description: "Show clear button",
            },
            {
              name: "multiple",
              type: "boolean",
              default: "false",
              description: "Allow multiple selections",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Disable the select",
            },
            { name: "error", type: "boolean", default: "false", description: "Show error state" },
            {
              name: "loading",
              type: "boolean",
              default: "false",
              description: "Show loading state",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default SelectDocs;
