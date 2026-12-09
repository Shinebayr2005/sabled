import { Button, VisuallyHidden } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const VisuallyHiddenDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        Give an icon-only button a name that screen readers announce but nobody sees.
      </p>
      <Example
        code={`<Button isIconOnly>
  <TrashIcon />
  <VisuallyHidden>Delete file</VisuallyHidden>
</Button>`}
      >
        <Button variant="flat">
          🗑<VisuallyHidden>Delete file</VisuallyHidden>
        </Button>
      </Example>
    </Section>

    <Section title="Skip link">
      <p className="mb-4 text-sm text-ink-muted">
        With <code>focusable</code> it appears when tabbed to. Click in the box and press Tab.
      </p>
      <Example
        code={`<VisuallyHidden as="a" href="#main" focusable>Skip to content</VisuallyHidden>`}
      >
        <div className="relative h-20 w-full rounded-lg border border-dashed border-line [transform:translateZ(0)]">
          <VisuallyHidden as="a" href="#main" focusable>
            Skip to content
          </VisuallyHidden>
        </div>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="VisuallyHidden" />
    </Section>
  </div>
);

export default VisuallyHiddenDocs;
