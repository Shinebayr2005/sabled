import { Select } from "sabled";
import { Example, PropTable, Section, SubSection } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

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

/** Remounts when `multiple` flips, since the value changes shape. */
const SelectPlay = (props: Record<string, unknown>) => (
  <Select fullWidth key={String(props.multiple)} label="Framework" options={options} {...props} />
);

const SelectDocs = () => {
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Select"
          component={SelectPlay as never}
          include={[
            "variant",
            "color",
            "size",
            "multiple",
            "searchable",
            "clearable",
            "invalid",
            "disabled",
          ]}
          fixedCode={["fullWidth", 'label="Framework"', "options={options}"]}
          frame={(n) => <div className="w-full max-w-xs">{n}</div>}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          className="space-y-4 max-w-md"
          code={`const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'angular', label: 'Angular' },
];

<Select options={options} placeholder="Select a framework" aria-label="Framework" />
<Select options={options} label="Framework" />`}
        >
          <Select options={options} placeholder="Select a framework" aria-label="Framework" />
          <Select options={options} label="Framework" placeholder="Choose your framework" />
        </Example>
      </Section>

      <Section title="Variants">
        <Example
          className="space-y-4 max-w-md"
          code={`<Select
  options={options}
  variant="outlined"
  label="Outlined"
  placeholder="Outlined variant"
/>
<Select options={options} variant="filled" label="Filled" placeholder="Filled variant" />
<Select options={options} variant="faded" label="Faded" placeholder="Faded variant" />
<Select
  options={options}
  variant="underlined"
  label="Underlined"
  placeholder="Underlined variant"
/>
<Select options={options} variant="borderless" label="Borderless" placeholder="Borderless variant" />`}
        >
          <Select
            options={options}
            variant="outlined"
            label="Outlined"
            placeholder="Outlined variant"
          />
          <Select options={options} variant="filled" label="Filled" placeholder="Filled variant" />
          <Select options={options} variant="faded" label="Faded" placeholder="Faded variant" />
          <Select
            options={options}
            variant="underlined"
            label="Underlined"
            placeholder="Underlined variant"
          />
          <Select
            options={options}
            variant="borderless"
            label="Borderless"
            placeholder="Borderless variant"
          />
        </Example>
      </Section>

      <Section title="Colors">
        <Example
          className="space-y-4 max-w-md"
          code={`<Select options={options} color="default" label="Default" placeholder="Default color" />
<Select options={options} color="primary" label="Primary" placeholder="Primary color" />
<Select options={options} color="success" label="Success" placeholder="Success color" />
<Select options={options} color="danger" label="Danger" placeholder="Danger color" />`}
        >
          <Select options={options} color="default" label="Default" placeholder="Default color" />
          <Select options={options} color="primary" label="Primary" placeholder="Primary color" />
          <Select options={options} color="success" label="Success" placeholder="Success color" />
          <Select options={options} color="danger" label="Danger" placeholder="Danger color" />
        </Example>
      </Section>

      <Section title="Sizes">
        <Example
          className="space-y-4 max-w-md"
          code={`<Select options={options} size="sm" label="Small" placeholder="Small size" />
<Select options={options} size="md" label="Medium" placeholder="Medium size" />
<Select options={options} size="lg" label="Large" placeholder="Large size" />`}
        >
          <Select options={options} size="sm" label="Small" placeholder="Small size" />
          <Select options={options} size="md" label="Medium" placeholder="Medium size" />
          <Select options={options} size="lg" label="Large" placeholder="Large size" />
        </Example>
      </Section>

      <Section title="Features">
        <SubSection title="Searchable">
          <Example
            className="max-w-md"
            code={`<Select options={options} searchable placeholder="Type to search..." />`}
          >
            <Select
              options={options}
              label="Searchable Select"
              searchable
              placeholder="Type to search..."
            />
          </Example>
        </SubSection>

        <SubSection title="Clearable">
          <Example
            className="max-w-md"
            code={`<Select options={options} label="Clearable Select" clearable defaultValue="react" />`}
          >
            <Select options={options} label="Clearable Select" clearable defaultValue="react" />
          </Example>
        </SubSection>

        <SubSection title="Multiple Selection">
          <Example
            className="max-w-md"
            code={`<Select options={options} multiple placeholder="Select multiple..." />`}
          >
            <Select
              options={options}
              label="Multiple Select"
              multiple
              placeholder="Select multiple frameworks"
            />
          </Example>
        </SubSection>

        <SubSection title="With Descriptions">
          <Example
            className="max-w-md"
            code={`<Select
  options={optionsWithDesc}
  label="With Descriptions"
  placeholder="Select a framework"
/>`}
          >
            <Select
              options={optionsWithDesc}
              label="With Descriptions"
              placeholder="Select a framework"
            />
          </Example>
        </SubSection>
      </Section>

      <Section title="Native">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                <code>native</code> нь талбарын ижил харагдацтай браузерын өөрийн select-ийг
                ашиглана: утсан дээр системийн сонгогч, popup script байхгүй. Улс гэх мэт урт,
                энгийн жагсаалтад тохиромжтой. Бүлгүүд <code>optgroup</code> болно.
              </>
            }
          >
            <code>native</code> uses the browser's own select with the same field look: the system
            picker on phones and no popup script. Good for long, simple lists such as countries.
            Groups become <code>optgroup</code>s.
          </Tx>
        </p>
        <Example
          className="w-full"
          code={`<Select native label="Country" placeholder="Choose a country" options={countries} />`}
        >
          <div className="grid w-full max-w-md gap-4">
            <Select
              native
              label="Country"
              placeholder="Choose a country"
              options={[
                { value: "mn", label: "Mongolia", group: "Asia" },
                { value: "jp", label: "Japan", group: "Asia" },
                { value: "kr", label: "South Korea", group: "Asia" },
                { value: "de", label: "Germany", group: "Europe" },
                { value: "fr", label: "France", group: "Europe" },
              ]}
            />
            <Select
              native
              variant="outlined"
              label="Size"
              defaultValue="md"
              options={[
                { value: "sm", label: "Small" },
                { value: "md", label: "Medium" },
                { value: "lg", label: "Large" },
              ]}
            />
          </div>
        </Example>
      </Section>

      <Section title="States">
        <SubSection title="Disabled">
          <Example
            className="max-w-md"
            code={`<Select options={options} label="Disabled" disabled placeholder="Cannot select" />`}
          >
            <Select options={options} label="Disabled" disabled placeholder="Cannot select" />
          </Example>
        </SubSection>

        <SubSection title="Error">
          <Example
            className="max-w-md"
            code={`<Select
  options={options}
  label="Framework"
  invalid
  errorMessage="Please select a framework"
  placeholder="Select a framework"
/>`}
          >
            <Select
              options={options}
              label="Framework"
              invalid
              errorMessage="Please select a framework"
              placeholder="Select a framework"
            />
          </Example>
        </SubSection>

        <SubSection title="Loading">
          <Example
            className="max-w-md"
            code={`<Select options={options} label="Loading" loading placeholder="Loading options..." />`}
          >
            <Select options={options} label="Loading" loading placeholder="Loading options..." />
          </Example>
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
              type: '"outlined" | "filled" | "underlined" | "borderless"',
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
            {
              name: "invalid",
              type: "boolean",
              default: "false",
              description: "Show the invalid state",
            },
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
