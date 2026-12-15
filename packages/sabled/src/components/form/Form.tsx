import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { cx } from "../../utils/cx";
import { FormContext } from "./context";

/** Submitted values by field name; repeated names (checkbox groups) become arrays. */
export type FormValues = Record<string, FormDataEntryValue | FormDataEntryValue[]>;
/** Messages by field name. */
export type FormErrors = Record<string, string | undefined>;

export interface FormProps extends Omit<
  React.FormHTMLAttributes<HTMLFormElement>,
  "onSubmit" | "onReset"
> {
  children: React.ReactNode;
  /**
   * Called with the values once everything is valid. Return a promise to show
   * submit buttons as loading until it settles.
   */
  onSubmit?: (values: FormValues, event: React.FormEvent<HTMLFormElement>) => unknown;
  /** Your own checks, after the built-in ones (`required`, `type="email"`, `pattern`…). */
  validate?: (values: FormValues) => FormErrors | void | Promise<FormErrors | void>;
  /** Errors from elsewhere, e.g. the server. Each clears when its field is edited. */
  validationErrors?: FormErrors;
  onReset?: (event: React.FormEvent<HTMLFormElement>) => void;
}

const valuesOf = (form: HTMLFormElement): FormValues => {
  const out: FormValues = {};
  new FormData(form).forEach((v, k) => {
    const prev = out[k];
    out[k] = prev === undefined ? v : Array.isArray(prev) ? [...prev, v] : [prev, v];
  });
  return out;
};

const firstError = (errors: FormErrors) => Object.values(errors).some(Boolean);

/**
 * A form that validates on submit: it shows each field's message under the
 * field, focuses the first problem, and hands you plain values.
 */
const Form = forwardRef<HTMLFormElement, FormProps>(
  ({ children, onSubmit, validate, validationErrors, onReset, className, ...props }, ref) => {
    const formRef = useRef<HTMLFormElement>(null);
    useImperativeHandle(ref, () => formRef.current as HTMLFormElement);
    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setSubmitting] = useState(false);

    // server errors are shown until their field is edited; a new object shows them all again
    const [cleared, setCleared] = useState<Set<string>>(new Set());
    const [prevServer, setPrevServer] = useState(validationErrors);
    if (validationErrors !== prevServer) {
      setPrevServer(validationErrors);
      setCleared(new Set());
      // the newer answer wins over earlier messages for the same fields
      if (validationErrors) {
        const next = { ...errors };
        for (const k of Object.keys(validationErrors)) delete next[k];
        setErrors(next);
      }
    }

    const errorFor = (name: string) =>
      errors[name] ?? (cleared.has(name) ? undefined : validationErrors?.[name]);

    const clear = (name: string) => {
      if (errors[name]) setErrors(({ [name]: _gone, ...rest }) => rest);
      if (validationErrors?.[name] && !cleared.has(name)) setCleared(new Set(cleared).add(name));
    };

    const focusFirstInvalid = () =>
      requestAnimationFrame(() => {
        const el = formRef.current?.querySelector<HTMLElement>(
          '[aria-invalid="true"], [data-invalid]',
        );
        if (!el) return;
        // a group (radio, checkbox) isn't focusable itself: focus its first control
        const target = el.matches("input, select, textarea, button, [tabindex]")
          ? el
          : el.querySelector<HTMLElement>("input, button, [tabindex]");
        target?.focus();
      });

    const revision = useRef(0);
    const submitting = useRef(false);
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = e.currentTarget;
      if (submitting.current) return;
      submitting.current = true;
      const started = revision.current;
      try {
        // the browser's own checks, shown as sabled messages instead of bubbles
        const found: FormErrors = {};
        for (const el of Array.from(form.elements) as HTMLInputElement[]) {
          // multi-value fields check `required` on a nameless stand-in
          const key = el.name || el.dataset.formName;
          if (!key || !el.willValidate || el.validity.valid) continue;
          found[key] ??= el.validationMessage;
        }
        const values = valuesOf(form);
        if (!firstError(found) && validate) {
          setSubmitting(true);
          const errors = await validate(values);
          // An obsolete validation must never submit a reset or unmounted form.
          if (formRef.current !== form || started !== revision.current) return;
          Object.assign(found, errors ?? {});
        }

        setErrors(found);
        setCleared(new Set());
        if (firstError(found)) {
          focusFirstInvalid();
          return;
        }
        const result = onSubmit?.(values, e);
        if (result && typeof (result as Promise<unknown>).then === "function") {
          setSubmitting(true);
          await result;
        }
      } finally {
        submitting.current = false;
        setSubmitting(false);
      }
    };

    return (
      <FormContext.Provider value={{ errorFor, clear, isSubmitting }}>
        <form
          ref={formRef}
          noValidate
          aria-busy={isSubmitting || undefined}
          onSubmit={handleSubmit}
          onReset={(e) => {
            revision.current++;
            setErrors({});
            setCleared(new Set(Object.keys(validationErrors ?? {})));
            onReset?.(e);
          }}
          className={cx("sb flex flex-col gap-4", className)}
          {...props}
        >
          {children}
        </form>
      </FormContext.Provider>
    );
  },
);

Form.displayName = "Form";

export default Form;
