import { cx } from "../../utils/cx";
import "../../styles/base.css";
import "../business/styles.css";
import React, { useEffect, useRef, useState } from "react";
import { Drawer, type DrawerProps } from "../drawer";
import { Form, type FormValues, type FormErrors } from "../form";
import { Button } from "../button";
import { openConfirm } from "../confirm/api";
import { t, useWords } from "../../utils/locale";
export interface DrawerFormProps extends Pick<
  DrawerProps,
  "open" | "title" | "size" | "placement" | "className"
> {
  classNames?: Partial<Record<"fields" | "actions", string>>;
  styles?: Partial<Record<"fields" | "actions", React.CSSProperties>>;

  children: React.ReactNode;
  onOpenChange: (open: boolean) => void;
  onSave: (values: FormValues) => Promise<FormErrors | void> | FormErrors | void;
  labels?: Partial<Record<"save" | "cancel" | "discard" | "error", string>>;
}
export function DrawerForm({
  classNames,
  styles,
  open,
  onOpenChange,
  onSave,
  children,
  labels,
  ...rest
}: DrawerFormProps) {
  useWords();
  const [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [errors, setErrors] = useState<FormErrors>(),
    [failed, setFailed] = useState(false);
  const locked = useRef(false);
  // leaving the page takes the "Discard changes?" question along
  const asking = useRef<() => void>(undefined);
  useEffect(() => () => asking.current?.(), []);
  const text = {
    save: t("Save"),
    cancel: t("Cancel"),
    discard: t("Discard changes?"),
    error: t("Could not save. Try again."),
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
      if (dirty) {
        const question = openConfirm({ title: text.discard });
        asking.current = question.close;
        if (!(await question.result)) return;
      }
      close();
    } finally {
      asking.current = undefined;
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
          style={{ margin: 0, border: 0, padding: 0, minWidth: 0, ...styles?.fields }}
          className={cx("sb-business", classNames?.fields)}
        >
          {children}
        </fieldset>
        {failed && (
          <span role="alert" className="text-sm text-danger-600">
            {text.error}
          </span>
        )}
        <div className={cx("sb-business-row", classNames?.actions)} style={styles?.actions}>
          <Button type="button" variant="flat" disabled={busy} onClick={() => void cancel()}>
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
