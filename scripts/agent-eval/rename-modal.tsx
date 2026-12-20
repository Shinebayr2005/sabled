import { useState } from "react";
import { Button, Input, Modal } from "sabled";

export default function Rename({ name, rename }: { name: string; rename: (name: string) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(name);
  return (
    <>
      <Button
        onClick={() => {
          setDraft(name);
          setOpen(true);
        }}
      >
        Rename
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Rename project"
        footer={
          <>
            <Button variant="flat" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              color="primary"
              onClick={() => {
                rename(draft.trim());
                setOpen(false);
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <Input label="Name" value={draft} onValueChange={setDraft} />
      </Modal>
    </>
  );
}
