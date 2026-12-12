import { CloseButton } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const CloseButtonDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Өөр <code>aria-label</code> дамжуулаагүй бол screen reader-т "Close" гэж нэрлэгдэнэ.
            </>
          }
        >
          Named "Close" for screen readers unless you pass another <code>aria-label</code>.
        </Tx>
      </p>
      <Example
        playground="CloseButton"
        className="flex items-center gap-3"
        code={`<CloseButton size="sm" />
<CloseButton />
<CloseButton size="lg" aria-label="Dismiss banner" />`}
      >
        {(previewProps) => (
          <>
            <CloseButton size="sm" {...previewProps} />
            <CloseButton />
            <CloseButton size="lg" aria-label="Dismiss banner" />
          </>
        )}
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="CloseButton" />
    </Section>
  </div>
);

export default CloseButtonDocs;
