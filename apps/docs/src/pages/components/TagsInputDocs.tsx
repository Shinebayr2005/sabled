import { useState } from "react";
import { TagsInput } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const TagsInputDocs = () => {
  const [tags, setTags] = useState(["design", "react"]);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Enter эсвэл таслал tag нэмж, хоосон талбарт Backspace сүүлийнхийг устгаж, буулгасан
                жагсаалт хэд хэдэн tag болно.
              </>
            }
          >
            Enter or comma adds a tag, Backspace in the empty field removes the last one, and a
            pasted list becomes several tags.
          </Tx>
        </p>
        <Example
          playground="TagsInput"
          className="w-full max-w-md"
          code={`const [tags, setTags] = useState(["design", "react"]);

<TagsInput label="Topics" value={tags} onValueChange={setTags} placeholder="Add a topic" clearable />`}
        >
          {(previewProps) => (
            <>
              <TagsInput
                label="Topics"
                value={tags}
                onValueChange={setTags}
                placeholder="Add a topic"
                clearable
                {...previewProps}
              />
            </>
          )}
        </Example>
      </Section>
      <Section title="Limits and validation">
        <Example
          className="w-full max-w-md"
          code={`<TagsInput
  label="Invite"
  max={3}
  separators={[",", " "]}
  validate={(t) => /^\\S+@\\S+$/.test(t) || "Enter an email address"}
/>`}
        >
          <TagsInput
            label="Invite"
            variant="outlined"
            description="Up to 3 emails, separated by comma or space"
            max={3}
            separators={[",", " "]}
            validate={(t) => /^\S+@\S+$/.test(t) || "Enter an email address"}
          />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="TagsInput" />
      </Section>
    </div>
  );
};

export default TagsInputDocs;
