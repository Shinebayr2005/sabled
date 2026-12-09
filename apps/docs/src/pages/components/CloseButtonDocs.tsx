import { CloseButton } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const CloseButtonDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        Named "Close" for screen readers unless you pass another <code>aria-label</code>.
      </p>
      <Example
        className="flex items-center gap-3"
        code={`<CloseButton size="sm" />
<CloseButton />
<CloseButton size="lg" aria-label="Dismiss banner" />`}
      >
        <CloseButton size="sm" />
        <CloseButton />
        <CloseButton size="lg" aria-label="Dismiss banner" />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="CloseButton" />
    </Section>
  </div>
);

export default CloseButtonDocs;
