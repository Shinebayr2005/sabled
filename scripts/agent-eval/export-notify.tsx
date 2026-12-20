import { useState } from "react";
import { Button, notification } from "sabled";

export default function Export({ exportData }: { exportData: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      loading={busy}
      onClick={async () => {
        if (busy) return;
        setBusy(true);
        try {
          await exportData();
          notification.success({ title: "Export ready" });
        } catch {
          notification.error({ title: "Export failed" });
        } finally {
          setBusy(false);
        }
      }}
    >
      Export
    </Button>
  );
}
