import { Editable } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const EditableDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Текст дээр дарна (эсвэл focus хийгээд Enter). Enter эсвэл талбараас гарах нь хадгалж,
              Escape хуучин текстийг буцаана.
            </>
          }
        >
          Click the text (or focus it and press Enter). Enter or leaving the field saves, Escape
          puts the old text back.
        </Tx>
      </p>
      <Example
        playground="Editable"
        className="flex flex-col items-start gap-4"
        code={`<Editable size="lg" defaultValue="Q3 planning" aria-label="Document title" />
<Editable defaultValue="" placeholder="Add a description" aria-label="Description" />`}
      >
        {(previewProps) => (
          <>
            <Editable
              size="lg"
              defaultValue="Q3 planning"
              aria-label="Document title"
              {...previewProps}
            />
            <Editable defaultValue="" placeholder="Add a description" aria-label="Description" />
          </>
        )}
      </Example>
    </Section>
    <Section title="Controls and multiline">
      <Example
        className="flex w-full max-w-md flex-col items-start gap-4"
        code={`<Editable controls submitOnBlur={false} defaultValue="Rename me" />
<Editable multiline defaultValue={notes} />`}
      >
        <Editable controls submitOnBlur={false} defaultValue="Rename me" aria-label="Name" />
        <Editable
          multiline
          aria-label="Notes"
          defaultValue={"Ctrl/⌘ + Enter saves.\nEnter adds a line."}
        />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Editable" />
    </Section>
  </div>
);

export default EditableDocs;
