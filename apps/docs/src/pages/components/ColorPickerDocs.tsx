import { useState } from "react";
import { ColorInput, ColorPicker } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const swatches = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#a855f7",
  "#ec4899",
  "#18181b",
];

const ColorPickerDocs = () => {
  const [c, setC] = useState("#6366f1");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          Drag in the area or use arrow keys (Shift for bigger steps). The eyedropper appears in
          browsers that support it.
        </p>
        <Example
          code={`const [color, setColor] = useState("#6366f1");

<ColorPicker value={color} onValueChange={setColor} swatches={swatches} />`}
        >
          <div className="flex flex-wrap items-start gap-6">
            <ColorPicker value={c} onValueChange={setC} swatches={swatches} />
            <div className="flex flex-col items-center gap-2">
              <div className="size-24 rounded-2xl shadow-sm" style={{ background: c }} />
              <code className="text-sm">{c}</code>
            </div>
          </div>
        </Example>
      </Section>
      <Section title="With opacity">
        <Example code={`<ColorPicker alpha defaultValue="#22c55e99" />`}>
          <ColorPicker alpha defaultValue="#22c55e99" />
        </Example>
      </Section>
      <Section title="ColorInput">
        <p className="mb-4 text-sm text-ink-muted">A form field that opens the picker.</p>
        <Example
          className="w-full max-w-xs"
          code={`<ColorInput label="Brand colour" defaultValue="#6366f1" swatches={swatches} name="brand" />`}
        >
          <ColorInput
            label="Brand colour"
            defaultValue="#6366f1"
            swatches={swatches}
            name="brand"
          />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="ColorPicker" />
        <PropTable of="ColorInput" />
      </Section>
    </div>
  );
};

export default ColorPickerDocs;
