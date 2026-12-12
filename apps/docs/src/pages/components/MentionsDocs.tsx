import { Mentions } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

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
        <Tx
          mn={
            <>
              Хэн нэгнийг дурдахын тулд <code>@</code> бичнэ. Сум шилжүүлж, Enter эсвэл Tab оруулж,
              Escape хаана.
            </>
          }
        >
          Type <code>@</code> to mention someone. Arrows move, Enter or Tab inserts, Escape closes.
        </Tx>
      </p>
      <Example
        playground="Mentions"
        className="w-full max-w-md"
        code={`<Mentions label="Comment" options={people} placeholder="Write a comment…" />`}
      >
        {(previewProps) => (
          <>
            <Mentions
              label="Comment"
              options={people}
              placeholder="Write a comment, try @sa"
              {...previewProps}
            />
          </>
        )}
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
