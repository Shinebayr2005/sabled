import { useState } from "react";
import { Input, QRCode } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const QRCodeDocs = () => {
  const [v, setV] = useState("https://github.com/Shinebayr2005/sabled");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          Encoded in the browser with no dependencies, drawn as one SVG path. Unicode text works.
        </p>
        <Example code={`<QRCode value="https://github.com/Shinebayr2005/sabled" />`}>
          <div className="flex flex-wrap items-center gap-6">
            <QRCode value={v || " "} />
            <Input label="Value" value={v} onValueChange={setV} className="w-72" />
          </div>
        </Example>
      </Section>
      <Section title="Colours, levels and a logo">
        <p className="mb-4 text-sm text-ink-muted">
          With an icon the level defaults to H, so the code still reads with the middle covered.
        </p>
        <Example code={`<QRCode value="…" color="#4f46e5" icon="/logo.svg" />`}>
          <div className="flex flex-wrap items-center gap-6">
            <QRCode value="sabled" level="L" size={120} />
            <QRCode value="https://sabled.dev" color="#4f46e5" size={140} />
            <QRCode value="https://sabled.dev" icon="/favicon.svg" size={160} />
          </div>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="QRCode" />
      </Section>
    </div>
  );
};

export default QRCodeDocs;
