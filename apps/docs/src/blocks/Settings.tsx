import { useState } from "react";
import { Button, Switch, message } from "sabled";
export default function Settings({
  initial = false,
  save,
  mn = false,
}: {
  initial?: boolean;
  save?: (enabled: boolean) => Promise<void>;
  mn?: boolean;
}) {
  const [saved, setSaved] = useState(initial);
  const [enabled, setEnabled] = useState(initial);
  const [busy, setBusy] = useState(false);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 16,
      }}
    >
      <Switch checked={enabled} disabled={busy} onValueChange={setEnabled}>
        {mn ? "Долоо хоногийн тайлан" : "Weekly summary"}
      </Switch>
      <Button
        color="primary"
        disabled={enabled === saved}
        loading={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await save?.(enabled);
            setSaved(enabled);
            message.success(
              save
                ? mn
                  ? "Хадгаллаа"
                  : "Saved"
                : mn
                  ? "Энэ жишээнд хадгаллаа"
                  : "Saved in this preview",
            );
          } catch {
            message.error(mn ? "Хадгалж чадсангүй" : "Could not save");
          } finally {
            setBusy(false);
          }
        }}
      >
        {mn ? "Хадгалах" : "Save"}
      </Button>
    </div>
  );
}
