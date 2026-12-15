import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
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
    const [server, setServer] = useState<FormErrors>(validationErrors ?? {});
    const [prevServer, setPrevServer] = useState(validationErrors);
    if (validationErrors !== prevServer) {
      setPrevServer(validationErrors);
      setServer(validationErrors ?? {});
      // the newer answer wins over earlier messages for the same fields
      const next = { ...errors };
      for (const k in validationErrors) delete next[k];
      setErrors(next);
    }

    const errorFor = (name: string) => errors[name] ?? server[name];

    const clear = (name: string) => {
      const omit = ({ [name]: _gone, ...rest }: FormErrors) => rest;
      setErrors(omit);
      setServer(omit);
    };

    const focusFirstInvalid = () =>
      requestAnimationFrame(() => {
        const el = formRef.current?.querySelector<HTMLElement>(
          '[aria-invalid="true"], [data-invalid]',
        );
        if (!el) return;
        // a group (radio, checkbox) isn't focusable itself: focus its first control
        const control = "input,select,textarea,button,[tabindex]";
        const target = el.matches(control) ? el : el.querySelector<HTMLElement>(control);
        target?.focus();
      });

    const pending = useRef<{ validating: boolean } | null>(null);
    const invalidate = () => {
      if (!pending.current?.validating) return;
      pending.current = null;
      setSubmitting(false);
    };
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = e.currentTarget;
      if (pending.current) return;
      const attempt = { validating: !!validate };
      pending.current = attempt;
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
          // Native file edits invalidate via capture. Compare hidden and controlled text fields too.
          const draft = JSON.stringify(values);
          const errors = await validate(values);
          if (
            formRef.current !== form ||
            pending.current !== attempt ||
            draft !== JSON.stringify(valuesOf(form))
          )
            return;
          attempt.validating = false;
          Object.assign(found, errors);
        }

        setErrors(found);
        setServer(validationErrors ?? {});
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
        if (pending.current === attempt) {
          pending.current = null;
          setSubmitting(false);
        }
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
            invalidate();
            setErrors({});
            setServer({});
            onReset?.(e);
          }}
          className={"sb flex flex-col gap-4" + (className ? " " + className : "")}
          {...props}
          onChangeCapture={(event) => {
            invalidate();
            props.onChangeCapture?.(event);
          }}
        >
          {children}
        </form>
      </FormContext.Provider>
    );
  },
);

Form.displayName = "Form";

export default Form;
