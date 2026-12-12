import { useState } from "react";
import { ChipGroup } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const ChipGroupDocs = () => {
  const [tags, setTags] = useState<string[]>(["React"]);
  return (
    <div>
      <Section title="Multiple">
        <Example
          playground="ChipGroup"
          className="flex flex-col items-start gap-3"
          code={`const [tags, setTags] = useState(["React"]);

<ChipGroup multiple options={["React", "Vue", "Svelte", "Solid", "Angular"]} value={tags} onValueChange={setTags} />`}
        >
          {(previewProps) => (
            <>
              <ChipGroup
                aria-label="Frameworks"
                multiple
                options={["React", "Vue", "Svelte", "Solid", "Angular"]}
                value={tags}
                onValueChange={setTags}
                {...previewProps}
              />
              <span className="text-sm text-ink-muted">Selected: {tags.join(", ") || "none"}</span>
            </>
          )}
        </Example>
      </Section>
      <Section title="Single, outlined">
        <Example
          code={`<ChipGroup variant="outlined" color="default" defaultValue="all" options={["all", "open", "closed"]} />`}
        >
          <ChipGroup
            aria-label="Status"
            variant="outlined"
            color="default"
            defaultValue="all"
            options={[
              { value: "all", label: "All" },
              { value: "open", label: "Open" },
              { value: "closed", label: "Closed" },
            ]}
          />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="ChipGroup" />
      </Section>
    </div>
  );
};

export default ChipGroupDocs;
