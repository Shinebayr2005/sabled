import { Textarea } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section, SubSection } from "../../components/DocComponents";

const TextareaDocs = () => {
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Textarea"
          component={Textarea as never}
          include={[
            "variant",
            "color",
            "size",
            "radius",
            "resize",
            "invalid",
            "disabled",
            "readOnly",
            "required",
            "clearable",
          ]}
          fixedProps={{ label: "Message", placeholder: "Write something…" }}
          fixedCode={['label="Message"', 'placeholder="Write something…"']}
          frame={(node) => <div className="w-full max-w-sm">{node}</div>}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          className="space-y-4 max-w-md"
          code={`<Textarea placeholder="Enter your message..." />
<Textarea label="Description" placeholder="Write a description..." />`}
        >
          <Textarea placeholder="Enter your message..." />
          <Textarea label="Description" placeholder="Write a description..." />
        </Example>
      </Section>

      <Section title="Variants">
        <Example
          className="space-y-4 max-w-md"
          code={`<Textarea variant="filled" label="Filled" placeholder="Filled variant" />
<Textarea variant="outlined" label="Outlined" placeholder="Outlined variant" />
<Textarea variant="faded" label="Faded" placeholder="Faded variant" />
<Textarea variant="underlined" label="Underlined" placeholder="Underlined variant" />
<Textarea variant="borderless" label="Borderless" placeholder="Borderless variant" />`}
        >
          <Textarea variant="filled" label="Filled" placeholder="Filled variant" />
          <Textarea variant="outlined" label="Outlined" placeholder="Outlined variant" />
          <Textarea variant="faded" label="Faded" placeholder="Faded variant" />
          <Textarea variant="underlined" label="Underlined" placeholder="Underlined variant" />
          <Textarea variant="borderless" label="Borderless" placeholder="Borderless variant" />
        </Example>
      </Section>

      <Section title="Sizes">
        <Example
          className="space-y-4 max-w-md"
          code={`<Textarea size="sm" label="Small" placeholder="Small textarea" />
<Textarea size="md" label="Medium" placeholder="Medium textarea" />
<Textarea size="lg" label="Large" placeholder="Large textarea" />`}
        >
          <Textarea size="sm" label="Small" placeholder="Small textarea" />
          <Textarea size="md" label="Medium" placeholder="Medium textarea" />
          <Textarea size="lg" label="Large" placeholder="Large textarea" />
        </Example>
      </Section>

      <Section title="States">
        <SubSection title="Required">
          <Example
            className="max-w-md"
            code={`<Textarea label="Bio" required placeholder="Tell us about yourself" />`}
          >
            <Textarea label="Bio" required placeholder="Tell us about yourself" />
          </Example>
        </SubSection>

        <SubSection title="Disabled">
          <Example
            className="max-w-md"
            code={`<Textarea label="Disabled" disabled placeholder="Cannot edit" />`}
          >
            <Textarea label="Disabled" disabled placeholder="Cannot edit" />
          </Example>
        </SubSection>

        <SubSection title="Invalid">
          <Example
            className="max-w-md"
            code={`<Textarea
  label="Comment"
  invalid
  errorMessage="Comment must be at least 10 characters"
  placeholder="Enter your comment"
/>`}
          >
            <Textarea
              label="Comment"
              invalid
              errorMessage="Comment must be at least 10 characters"
              placeholder="Enter your comment"
            />
          </Example>
        </SubSection>
      </Section>

      <Section title="Rows">
        <Example
          className="space-y-4 max-w-md"
          code={`<Textarea rows={3} placeholder="3 rows" />
<Textarea rows={6} placeholder="6 rows" />`}
        >
          <Textarea label="3 Rows" rows={3} placeholder="3 rows textarea" />
          <Textarea label="6 Rows" rows={6} placeholder="6 rows textarea" />
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Textarea"
          props={[
            {
              name: "variant",
              type: '"filled" | "faded" | "outlined" | "underlined"',
              default: '"filled"',
              description: "The visual style",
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
              description: "The size of the textarea",
            },
            { name: "label", type: "string", default: "-", description: "The label text" },
            { name: "description", type: "string", default: "-", description: "Helper text below" },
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
              description: "Marks as required",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Disables the textarea",
            },
            { name: "rows", type: "number", default: "3", description: "Number of visible rows" },
            {
              name: "maxLength",
              type: "number",
              default: "-",
              description: "Maximum character limit",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default TextareaDocs;
