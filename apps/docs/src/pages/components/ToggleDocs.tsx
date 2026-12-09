import { Toggle } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const Bold = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    aria-hidden
  >
    <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" />
  </svg>
);

const ToggleDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Toggle"
        component={Toggle as never}
        include={["variant", "color", "size", "disabled"]}
        children="Bold"
      />
    </Section>
    <Section title="Icon only">
      <Example
        className="flex items-center gap-2"
        code={`<Toggle iconOnly aria-label="Bold"><BoldIcon /></Toggle>`}
      >
        <Toggle iconOnly aria-label="Bold" size="sm">
          <Bold />
        </Toggle>
        <Toggle iconOnly aria-label="Bold" defaultPressed>
          <Bold />
        </Toggle>
        <Toggle iconOnly aria-label="Bold" size="lg" variant="outlined" color="primary">
          <Bold />
        </Toggle>
      </Example>
    </Section>
    <Section title="Colors">
      <Example
        className="flex flex-wrap items-center gap-2"
        code={`<Toggle color="primary" defaultPressed>Primary</Toggle>`}
      >
        {(["default", "primary", "secondary", "success", "warning", "danger"] as const).map((c) => (
          <Toggle key={c} color={c} defaultPressed variant="outlined">
            {c}
          </Toggle>
        ))}
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Toggle" />
    </Section>
  </div>
);

export default ToggleDocs;
