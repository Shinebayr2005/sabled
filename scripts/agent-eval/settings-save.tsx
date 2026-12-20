import { useState } from "react";
import { Button, Switch } from "sabled";

export default function Settings({
  initial,
  save,
}: {
  initial: boolean;
  save: (enabled: boolean) => void;
}) {
  const [saved, setSaved] = useState(initial);
  const [enabled, setEnabled] = useState(initial);
  return (
    <>
      <Switch checked={enabled} onValueChange={setEnabled}>
        Email notifications
      </Switch>
      <Button
        disabled={enabled === saved}
        onClick={() => {
          save(enabled);
          setSaved(enabled);
        }}
      >
        Save
      </Button>
    </>
  );
}
