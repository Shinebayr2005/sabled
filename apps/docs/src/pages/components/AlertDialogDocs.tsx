import { useState } from "react";
import { AlertDialog, Button } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const AlertDialogDocs = () => {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("—");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                <code>confirm()</code>-тэй ижил цонх, гэхдээ <code>open</code> төлөвтэй JSX
                хэлбэрээр бичигдсэн. Тохирохыг нь сонго: нэг удаагийн асуултад функц, цонх модонд
                чинь байрлах үед энийг.
              </>
            }
          >
            The same dialog as <code>confirm()</code>, written as JSX with an <code>open</code>{" "}
            state. Use whichever fits: the function for one-off questions, this when the dialog
            lives in your tree.
          </Tx>
        </p>
        <Example
          playground="AlertDialog"
          code={`<AlertDialog open={open} onOpenChange={setOpen} type="danger" title="Delete project?" content="…" confirmText="Delete" onConfirm={remove} />`}
        >
          {(previewProps) => (
            <>
              <div className="flex items-center gap-4">
                <Button color="danger" variant="flat" onClick={() => setOpen(true)}>
                  Delete project
                </Button>
                <span className="text-sm text-ink-muted">Last: {last}</span>
                <AlertDialog
                  open={open}
                  onOpenChange={setOpen}
                  type="danger"
                  title="Delete project?"
                  content="All 24 files and their history will be removed for everyone."
                  confirmText="Delete"
                  confirmColor="danger"
                  onConfirm={() => setLast("deleted")}
                  onCancel={() => setLast("cancelled")}
                  {...previewProps}
                />
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="AlertDialog" />
      </Section>
    </div>
  );
};

export default AlertDialogDocs;
