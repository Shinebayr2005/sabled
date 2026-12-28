import { cx, merge } from "../../utils/cx";
import "../../styles/base.css";
import "../business/styles.css";
import React, { useState } from "react";
import { Button } from "../button";
import { Form, type FormErrors } from "../form";
import { Input } from "../input";
import { Steps } from "../steps";
import { t, useWords } from "../../utils/locale";
export interface BuilderField {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "password";
  required?: boolean;
  when?: { field: string; equals: string };
}
export interface BuilderStep {
  title: string;
  fields: readonly BuilderField[];
}
export interface FormBuilderProps {
  classNames?: Partial<Record<"base" | "actions", string>>;
  styles?: Partial<Record<"base" | "actions", React.CSSProperties>>;

  steps: readonly BuilderStep[];
  defaultValues?: Record<string, string>;
  onSave: (data: Record<string, string>) => Promise<void | FormErrors> | void | FormErrors;
  className?: string;
  labels?: Partial<Record<"next" | "back" | "submit" | "error", string>>;
}
export function FormBuilder({
  classNames,
  styles,
  steps,
  defaultValues = {},
  onSave,
  className,
  labels,
}: FormBuilderProps) {
  useWords();
  const [index, setIndex] = useState(0),
    [values, setValues] = useState(defaultValues),
    [errors, setErrors] = useState<FormErrors>(),
    [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false);
  const current = Math.min(index, steps.length - 1);
  if (current < 0) return null;
  const visible = (f: BuilderField) => !f.when || values[f.when.field] === f.when.equals;
  const last = current === steps.length - 1;
  return (
    <div
      className={merge(cx("sb sb-business " + (className ?? "")), classNames?.base)}
      style={styles?.base}
    >
      {steps.length > 1 && (
        <Steps
          orientation="horizontal"
          current={current}
          items={steps.map((s) => ({ title: s.title }))}
        />
      )}
      <Form
        key={current}
        className="sb-business-enter"
        validationErrors={errors}
        onSubmit={async () => {
          if (!last) {
            setIndex(current + 1);
            return;
          }
          setBusy(true);
          setFailed(false);
          try {
            const data = Object.fromEntries(
              steps.flatMap((s) =>
                s.fields.filter(visible).map((f) => [f.name, values[f.name] ?? ""]),
              ),
            );
            const issues = await onSave(data);
            setErrors(issues || undefined);
            if (issues) {
              const i = steps.findIndex((s) => s.fields.some((f) => visible(f) && issues[f.name]));
              if (i >= 0) setIndex(i);
            }
          } catch {
            setFailed(true);
          } finally {
            setBusy(false);
          }
        }}
      >
        {steps[current].fields.filter(visible).map((f) => (
          <Input
            key={f.name}
            label={f.label}
            type={f.type}
            name={f.name}
            disabled={busy}
            required={f.required}
            value={values[f.name] ?? ""}
            onValueChange={(v) => {
              setValues({ ...values, [f.name]: v });
              setErrors((old) => ({ ...old, [f.name]: undefined }));
            }}
          />
        ))}
        {failed && <span role="alert">{labels?.error ?? t("Could not save. Try again.")}</span>}
        <div className={cx("sb-business-row", classNames?.actions)} style={styles?.actions}>
          {current > 0 && (
            <Button type="button" disabled={busy} onClick={() => setIndex(current - 1)}>
              {labels?.back ?? t("Back")}
            </Button>
          )}
          <Button type="submit" color="primary" loading={busy}>
            {last ? (labels?.submit ?? t("Submit")) : (labels?.next ?? t("Next"))}
          </Button>
        </div>
      </Form>
    </div>
  );
}
