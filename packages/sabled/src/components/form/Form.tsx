import { merge } from "../../utils/cx";
import "../../styles/base.css";
import "../../styles/shake.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { FormContext } from "./context";
import { revealInvalid, validityMessage } from "../../utils/validity";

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
   * submit buttons as loading until it settles. Further submits are ignored
   * until then; a rejected promise unlocks the form for a retry.
   * Return `{ errors: { email: "Already taken" } }` to show the server's answer
   * under the fields, like `validationErrors`.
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
    if (Array.isArray(prev)) prev.push(v);
    else out[k] = prev === undefined ? v : [prev, v];
  });
  return out;
};

/** The messages in what onSubmit returned; anything else it returns is not ours. */
const returnedErrors = (result: unknown): FormErrors | undefined => {
  const errors = (result as { errors?: unknown } | null | undefined)?.errors;
  if (!errors || typeof errors !== "object" || Array.isArray(errors)) return;
  const own = Object.entries(errors).filter(([, text]) => text && typeof text === "string");
  return own.length ? Object.fromEntries(own) : undefined;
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
    // fields whose current message came from the built-in checks
    const [builtIn, setBuiltIn] = useState<ReadonlySet<string>>(new Set());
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
    const builtInFor = (name: string) => builtIn.has(name) && errors[name] !== undefined;

    const clear = (name: string) => {
      const omit = ({ [name]: _gone, ...rest }: FormErrors) => rest;
      setErrors(omit);
      setServer(omit);
    };

    // after the messages render: shake every invalid field, focus the first
    const focusFirstInvalid = () =>
      requestAnimationFrame(() => formRef.current && revealInvalid(formRef.current));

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
          found[key] ??= validityMessage(el) || el.validationMessage;
        }
        const native = new Set(Object.keys(found));
        const values = valuesOf(form);
        if (!firstError(found) && validate) {
          setSubmitting(true);
          // Capture handles file edits. Check non-interactive and controlled fields too.
          const draft = JSON.stringify(values);
          let errors: FormErrors | void;
          try {
            errors = await validate(values);
          } catch {
            // a check that failed (e.g. offline) proves nothing: don't send, unlock
            return;
          }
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
        setBuiltIn(native);
        setServer(validationErrors ?? {});
        if (firstError(found)) {
          focusFirstInvalid();
          return;
        }
        let result = onSubmit?.(values, e);
        if (result && typeof (result as Promise<unknown>).then === "function") {
          setSubmitting(true);
          try {
            result = await result;
          } catch {
            // Like confirm(): a failed save unlocks the form for a retry. The
            // promise is yours, so show the error from onSubmit itself.
            return;
          }
        }
        const refused = returnedErrors(result);
        if (refused && formRef.current === form) {
          setErrors(refused);
          setBuiltIn(new Set());
          focusFirstInvalid();
        }
      } finally {
        if (pending.current === attempt) {
          pending.current = null;
          setSubmitting(false);
        }
      }
    };

    return (
      <FormContext.Provider value={{ errorFor, builtInFor, clear, isSubmitting }}>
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
          className={merge("sb flex flex-col gap-4", className)}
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
