import { useRef, useState } from "react";
import { Button, ClickOutside } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const ClickOutsideDocs = () => {
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState("—");
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Гадна дарах эсвэл Escape үед <code>onDismiss</code> дуудна. Нээгчийн өөрийнх нь
                даралт тооцогдохгүйн тулд түүнийг <code>ignore</code>-д дамжуулна.
              </>
            }
          >
            Calls <code>onDismiss</code> on a press outside or on Escape. Pass the opener in{" "}
            <code>ignore</code> so its own click doesn't count.
          </Tx>
        </p>
        <Example
          playground="ClickOutside"
          code={`<ClickOutside active={open} ignore={[buttonRef]} onDismiss={() => setOpen(false)}>…</ClickOutside>`}
        >
          {(previewProps) => (
            <>
              <div className="relative flex flex-col items-start gap-2">
                <Button ref={btn} size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
                  Panel
                </Button>
                {open && (
                  <ClickOutside
                    active={open}
                    ignore={[btn]}
                    onDismiss={(r) => {
                      setOpen(false);
                      setWhy(r);
                    }}
                    className="w-60 rounded-xl border border-line bg-background p-4 text-sm shadow-lg"
                    {...previewProps}
                  >
                    Click anywhere else, or press Escape.
                  </ClickOutside>
                )}
                <span className="text-sm text-ink-muted">Closed by: {why}</span>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="ClickOutside" />
      </Section>
    </div>
  );
};

export default ClickOutsideDocs;
