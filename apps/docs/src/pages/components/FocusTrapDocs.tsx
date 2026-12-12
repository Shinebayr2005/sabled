import { useState } from "react";
import { Button, FocusTrap, Input } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const FocusTrapDocs = () => {
  const [active, setActive] = useState(false);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Идэвхтэй үед Tab дотроо эргэлдэнэ. Эхлээд <code>[data-autofocus]</code>-д focus
                хийж, дуусахад focus-ийг байсан газарт нь буцаана. Modal, Drawer, CommandPalette
                ижил хавх ашигладаг.
              </>
            }
          >
            While active, Tab cycles inside. It focuses <code>[data-autofocus]</code> first and
            hands focus back to where it was when it ends. Modal, Drawer and CommandPalette use the
            same trap.
          </Tx>
        </p>
        <Example playground="FocusTrap" code={`<FocusTrap active={editing}>…</FocusTrap>`}>
          {(previewProps) => (
            <>
              <div className="flex flex-col gap-3">
                <Button
                  size="sm"
                  variant="flat"
                  onClick={() => setActive(true)}
                  className="self-start"
                >
                  Start trap
                </Button>
                <FocusTrap
                  active={active}
                  className={
                    "flex max-w-sm flex-col gap-3 rounded-xl border p-4 " +
                    (active ? "border-primary" : "border-line")
                  }
                  {...previewProps}
                >
                  <Input label="Title" data-autofocus />
                  <Input label="Tags" />
                  <Button size="sm" onClick={() => setActive(false)}>
                    Done (release)
                  </Button>
                </FocusTrap>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="FocusTrap" />
      </Section>
    </div>
  );
};

export default FocusTrapDocs;
