import { Mentions } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const people = [
  { value: "bat", label: "Bat-Erdene", description: "Design" },
  { value: "saraa", label: "Saraa", description: "Engineering" },
  { value: "tuul", label: "Tuul", description: "Product" },
  { value: "anu", label: "Anu", description: "Support" },
];
const channels = ["general", "design", "releases"];

const MentionsDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        Type <code>@</code> to mention someone. Arrows move, Enter or Tab inserts, Escape closes.
      </p>
      <Example
        className="w-full max-w-md"
        code={`<Mentions label="Comment" options={people} placeholder="Write a comment…" />`}
      >
        <Mentions label="Comment" options={people} placeholder="Write a comment, try @sa" />
      </Example>
    </Section>
    <Section title="Several triggers">
      <Example
        className="w-full max-w-md"
        code={`<Mentions
  triggers={["@", "#"]}
  optionsFor={(trigger) => (trigger === "@" ? people : channels)}
/>`}
      >
        <Mentions
          label="Message"
          variant="outlined"
          triggers={["@", "#"]}
          optionsFor={(t) => (t === "@" ? people : channels)}
          placeholder="@person or #channel"
        />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Mentions" />
    </Section>
  </div>
);

export default MentionsDocs;
