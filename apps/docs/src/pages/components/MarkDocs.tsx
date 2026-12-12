import { Mark } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const MarkDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example
        playground="Mark"
        className="max-w-md"
        code={`<p>Search results for <Mark>button</Mark></p>`}
      >
        {(previewProps) => (
          <>
            <p className="text-sm text-ink">
              A <Mark {...previewProps}>button</Mark> triggers an action; a link goes somewhere.
            </p>
          </>
        )}
      </Example>
    </Section>

    <Section title="Colors">
      <Example
        className="flex flex-wrap gap-3 text-sm"
        code={`<Mark color="primary">primary</Mark> <Mark color="success">success</Mark> …`}
      >
        {(["default", "primary", "secondary", "success", "warning", "danger"] as const).map((c) => (
          <Mark key={c} color={c}>
            {c}
          </Mark>
        ))}
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Mark" />
    </Section>
  </div>
);

export default MarkDocs;
