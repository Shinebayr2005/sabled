import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "sabled";
import { Example, PropTable, Section, SubSection } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const ToggleGroupDocs = () => {
  const [marks, setMarks] = useState<string[]>(["b"]);
  return (
    <div>
      <Section title="Single">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Нэг удаад нэг зүйл дарагдсан. Сүүлийнх нь дарагдаагүй болохоос сэргийлэхэд{" "}
                <code>required</code> нэм. Сум товч зүйлс хооронд шилжинэ.
              </>
            }
          >
            One item pressed at a time. Add <code>required</code> to stop the last one being
            unpressed. Arrow keys move between items.
          </Tx>
        </p>
        <Example
          playground="ToggleGroup"
          code={`<ToggleGroup aria-label="Text alignment" defaultValue="left" required>
  <ToggleGroupItem value="left">Left</ToggleGroupItem>
  <ToggleGroupItem value="center">Center</ToggleGroupItem>
  <ToggleGroupItem value="right">Right</ToggleGroupItem>
</ToggleGroup>`}
        >
          {(previewProps) => (
            <>
              <ToggleGroup
                aria-label="Text alignment"
                defaultValue="left"
                required
                {...previewProps}
              >
                <ToggleGroupItem value="left">Left</ToggleGroupItem>
                <ToggleGroupItem value="center">Center</ToggleGroupItem>
                <ToggleGroupItem value="right">Right</ToggleGroupItem>
              </ToggleGroup>
            </>
          )}
        </Example>
      </Section>
      <Section title="Multiple">
        <Example
          className="flex flex-col items-start gap-3"
          code={`const [marks, setMarks] = useState(["b"]);

<ToggleGroup type="multiple" value={marks} onValueChange={setMarks} aria-label="Formatting">
  <ToggleGroupItem value="b">Bold</ToggleGroupItem>
  <ToggleGroupItem value="i">Italic</ToggleGroupItem>
  <ToggleGroupItem value="u">Underline</ToggleGroupItem>
</ToggleGroup>`}
        >
          <ToggleGroup
            type="multiple"
            value={marks}
            onValueChange={setMarks}
            aria-label="Formatting"
            color="primary"
          >
            <ToggleGroupItem value="b">Bold</ToggleGroupItem>
            <ToggleGroupItem value="i">Italic</ToggleGroupItem>
            <ToggleGroupItem value="u">Underline</ToggleGroupItem>
          </ToggleGroup>
          <span className="text-sm text-ink-muted">Pressed: {marks.join(", ") || "none"}</span>
        </Example>
      </Section>
      <Section title="Layout">
        <SubSection title="Separate items">
          <Example
            code={`<ToggleGroup attached={false} variant="flat" defaultValue="grid">...</ToggleGroup>`}
          >
            <ToggleGroup aria-label="View" attached={false} variant="flat" defaultValue="grid">
              <ToggleGroupItem value="list">List</ToggleGroupItem>
              <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
            </ToggleGroup>
          </Example>
        </SubSection>
        <SubSection title="Vertical">
          <Example code={`<ToggleGroup orientation="vertical">...</ToggleGroup>`}>
            <ToggleGroup aria-label="Size" orientation="vertical" defaultValue="m" size="sm">
              <ToggleGroupItem value="s">Small</ToggleGroupItem>
              <ToggleGroupItem value="m">Medium</ToggleGroupItem>
              <ToggleGroupItem value="l">Large</ToggleGroupItem>
            </ToggleGroup>
          </Example>
        </SubSection>
      </Section>
      <Section title="API Reference">
        <PropTable of="ToggleGroup" />
        <PropTable of="ToggleGroupItem" />
      </Section>
    </div>
  );
};

export default ToggleGroupDocs;
