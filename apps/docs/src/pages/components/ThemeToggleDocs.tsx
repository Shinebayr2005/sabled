import { ThemeToggle } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const ThemeToggleDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        Sets sabled's light or dark mode, remembers it, and reveals the new theme in a circle from
        the button where the browser has View Transitions. Reduced motion switches instantly.
      </p>
      <Example code={`<ThemeToggle />`}>
        <div className="flex items-center gap-3">
          <ThemeToggle size="sm" storageKey="sabled-docs-theme" />
          <ThemeToggle storageKey="sabled-docs-theme" />
          <ThemeToggle size="lg" storageKey="sabled-docs-theme" />
        </div>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="ThemeToggle" />
    </Section>
  </div>
);

export default ThemeToggleDocs;
