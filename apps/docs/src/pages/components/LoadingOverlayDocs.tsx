import { useState } from "react";
import { Button, Input, LoadingOverlay } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const LoadingOverlayDocs = () => {
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Байрлалтай эцэг элементээ бүрхэж, ачаалах үед даралтыг хаана. <code> relative</code>{" "}
                хайрцаг дотор байрлуул.
              </>
            }
          >
            Covers its positioned parent and blocks clicks while something loads. Put it inside a
            <code> relative</code> box.
          </Tx>
        </p>
        <Example
          playground="LoadingOverlay"
          code={`<div className="relative isolate overflow-clip rounded-xl">\n  <LoadingOverlay visible={saving} label="Saving" showLabel />\n  <form>…</form>\n</div>`}
        >
          {(previewProps) => (
            <>
              <div className="flex w-full max-w-sm flex-col gap-3">
                <div className="relative isolate flex flex-col gap-3 overflow-clip rounded-xl border border-line p-4">
                  <LoadingOverlay visible={busy} label="Saving" showLabel {...previewProps} />
                  <Input label="Name" defaultValue="Ana Bat" />
                  <Input label="Email" defaultValue="ana@example.com" />
                  <Button
                    color="primary"
                    onClick={() => {
                      setBusy(true);
                      setTimeout(() => setBusy(false), 1500);
                    }}
                  >
                    Save
                  </Button>
                </div>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="LoadingOverlay" />
      </Section>
    </div>
  );
};

export default LoadingOverlayDocs;
