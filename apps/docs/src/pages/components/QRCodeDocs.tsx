import { useState } from "react";
import { Input, QRCode } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const QRCodeDocs = () => {
  const [v, setV] = useState("https://github.com/Shinebayr2005/sabled");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Браузерт ямар ч хамааралгүйгээр кодлогдож, нэг SVG path болж зурагдана. Unicode
                текст ажиллана.
              </>
            }
          >
            Encoded in the browser with no dependencies, drawn as one SVG path. Unicode text works.
          </Tx>
        </p>
        <Example
          playground="QRCode"
          code={`<QRCode value="https://github.com/Shinebayr2005/sabled" />`}
        >
          {(previewProps) => (
            <>
              <div className="flex w-full flex-wrap items-center justify-center gap-5">
                <QRCode value={v || " "} {...previewProps} />
                <Input label="Value" value={v} onValueChange={setV} className="w-full max-w-72" />
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="Colours, levels and a logo">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={<>Дүрс тэмдэгтэй үед түвшин анхдагчаар H тул голыг нь халхалсан ч код уншигдана.</>}
          >
            With an icon the level defaults to H, so the code still reads with the middle covered.
          </Tx>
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
