import { useState } from "react";
import { AlertDialog, Button } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const AlertDialogDocs = () => {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("—");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          The same dialog as <code>confirm()</code>, written as JSX with an <code>open</code> state.
          Use whichever fits: the function for one-off questions, this when the dialog lives in your
          tree.
        </p>
        <Example
          code={`<AlertDialog open={open} onOpenChange={setOpen} type="danger" title="Delete project?" content="…" confirmText="Delete" onConfirm={remove} />`}
        >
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
            />
          </div>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="AlertDialog" />
      </Section>
    </div>
  );
};

export default AlertDialogDocs;
