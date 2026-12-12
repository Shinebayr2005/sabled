import "../../styles/base.css";
import "../business/styles.css";
import React, { useRef, useState } from "react";
import { Drawer, type DrawerProps } from "../drawer";
import { Form, type FormValues, type FormErrors } from "../form";
import { Button } from "../button";
import { confirm } from "../confirm";
export interface DrawerFormProps extends Pick<
  DrawerProps,
  "open" | "title" | "size" | "placement" | "className"
> {
  children: React.ReactNode;
  onOpenChange: (open: boolean) => void;
  onSave: (values: FormValues) => Promise<FormErrors | void> | FormErrors | void;
  labels?: Partial<Record<"save" | "cancel" | "discard" | "error", string>>;
}
export function DrawerForm({
  open,
  onOpenChange,
  onSave,
  children,
  labels,
  ...rest
}: DrawerFormProps) {
  const [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [errors, setErrors] = useState<FormErrors>(),
    [failed, setFailed] = useState(false);
  const locked = useRef(false);
  const text = {
    save: "Save",
    cancel: "Cancel",
    discard: "Discard changes?",
    error: "Could not save. Try again.",
    ...labels,
  };
  function close() {
    setDirty(false);
    setErrors(undefined);
    setFailed(false);
    onOpenChange(false);
  }
  async function cancel() {
    if (locked.current) return;
    locked.current = true;
    try {
      if (!dirty || (await confirm({ title: text.discard }))) close();
    } finally {
      locked.current = false;
    }
  }
  return (
    <Drawer {...rest} open={open} onClose={() => void cancel()}>
      <Form
        validationErrors={errors}
        onChange={() => setDirty(true)}
        onSubmit={async (values) => {
          if (locked.current) return;
          locked.current = true;
          setBusy(true);
          setFailed(false);
          try {
            const issues = await onSave(values);
            if (issues && Object.values(issues).some(Boolean)) setErrors(issues);
            else close();
          } catch {
            setFailed(true);
          } finally {
            locked.current = false;
            setBusy(false);
          }
        }}
      >
        <fieldset
          disabled={busy}
          style={{ margin: 0, border: 0, padding: 0, minWidth: 0 }}
          className="sb-business"
        >
          {children}
        </fieldset>
        {failed && <span role="alert">{text.error}</span>}
        <div className="sb-business-row">
          <Button type="button" disabled={busy} onClick={() => void cancel()}>
            {text.cancel}
          </Button>
          <Button type="submit" color="primary" loading={busy}>
            {text.save}
          </Button>
        </div>
      </Form>
    </Drawer>
  );
}
