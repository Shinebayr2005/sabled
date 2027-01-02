import { Textarea } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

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

      <Section title="Variants and sizes">
        <Example
          className="grid w-full items-start gap-4 sm:grid-cols-2"
          code={`<Textarea variant="outlined" label="Message" />
<Textarea size="sm" label="Message" />
<Textarea rows={6} label="Message" />`}
        >
          {(["filled", "outlined", "faded", "underlined", "borderless"] as const).map((v) => (
            <Textarea key={v} variant={v} label={v} placeholder="Write something…" />
          ))}
          <Textarea size="sm" label="sm" placeholder="Write something…" />
          <Textarea size="lg" label="lg" placeholder="Write something…" />
          <Textarea rows={6} label="6 rows" placeholder="Write something…" />
        </Example>
      </Section>

      <Section title="States">
        <Example
          className="grid w-full items-start gap-4 sm:grid-cols-2"
          code={`<Textarea label="Bio" required />
<Textarea label="Comment" invalid errorMessage="Comment must be at least 10 characters" />
<Textarea label="Disabled" disabled />`}
        >
          <Textarea label="Bio" required placeholder="Tell us about yourself" />
          <Textarea
            label="Comment"
            invalid
            errorMessage="Comment must be at least 10 characters"
            placeholder="Enter your comment"
          />
          <Textarea label="Disabled" disabled placeholder="Cannot edit" />
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Textarea"
          props={[
            { name: "rows", type: "number", default: "3", description: "Number of visible rows" },
          ]}
        />
      </Section>
    </div>
  );
};

export default TextareaDocs;
