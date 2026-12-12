import { useState } from "react";
import { Button, Portal } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const PortalDocs = () => {
  const [on, setOn] = useState(false);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Гаднах элементийн overflow эсвэл z-index тохиргооноос болж цэс, цонх халхлагдвал
                агуулгыг <code>document.body</code> эсвэл өөр элемент дотор байрлуулж болно. Товшилт
                зэрэг үйл явдлыг React анхны компонентын бүтцээр нь дамжуулна. Сервер дээр Portal
                агуулгаа харуулахгүй.
              </>
            }
          >
            Renders its children into <code>document.body</code> (or any target), outside overflow
            and z-index traps. React events still bubble through your tree. Nothing renders on the
            server.
          </Tx>
        </p>
        <Example
          playground="Portal"
          code={`<Portal>\n  <div className="fixed bottom-4 right-4">…</div>\n</Portal>`}
        >
          {(previewProps) => (
            <>
              <div className="h-24 overflow-hidden rounded-xl border border-line p-4">
                <Button size="sm" onClick={() => setOn(!on)}>
                  {on ? "Remove" : "Add"} a corner note
                </Button>
                {on && (
                  <Portal {...previewProps}>
                    <div
                      role="status"
                      className="fixed end-4 bottom-4 z-50 rounded-xl bg-default-900 px-4 py-3 text-sm text-default-50 shadow-lg"
                    >
                      I live in document.body, not in the clipped box.
                    </div>
                  </Portal>
                )}
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Portal" />
      </Section>
    </div>
  );
};

export default PortalDocs;
