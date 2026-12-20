import { useState } from "react";
import { Button, confirm, message } from "sabled";

export default function Approve({ approve }: { approve: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      loading={busy}
      onClick={async () => {
        if (busy) return;
        if (!(await confirm({ title: "Approve this order?", confirmText: "Yes" }))) return;
        setBusy(true);
        try {
          await approve();
          message.success("Saved");
        } catch {
          message.error("Failed");
        } finally {
          setBusy(false);
        }
      }}
    >
      Approve
    </Button>
  );
}
