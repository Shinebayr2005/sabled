import { createContext, useContext, useEffect, useState, type RefObject } from "react";
import { revealInvalid, shake, shakeTargetOf, validityMessage } from "../../utils/validity";

export interface FormContextValue {
  /** Error message for a field name, if any. */
  errorFor: (name: string) => string | undefined;
  /** True when that message is the built-in one (`required`, `type="email"`…). */
  builtInFor?: (name: string) => boolean;
  /** Forget a field's error (the person is fixing it). */
  clear: (name: string) => void;
  isSubmitting: boolean;
}

export const FormContext = createContext<FormContextValue | null>(null);

/** Used by sabled fields: their error from the surrounding `<Form>`, and a way to clear it. */
export function useFormField(name: string | undefined) {
  const form = useContext(FormContext);
  const error = name && form ? form.errorFor(name) : undefined;
  return {
    error,
    clear: () => {
      if (name && error) form?.clear(name);
    },
  };
}

type Validatable = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/**
 * A field's error to show, from a surrounding `<Form>` or, in a plain
 * `<form>`, from the browser's own checks (shown here instead of its bubble).
 * The field's own `errorMessage` replaces a built-in message.
 */
export function useFieldError<T>(
  name: string | undefined,
  own?: T,
  control?: RefObject<Validatable | null>,
) {
  const form = useContext(FormContext);
  const [native, setNative] = useState<string>();
  const formError = name && form ? form.errorFor(name) : undefined;
  const hasOwn = own != null && (own as unknown) !== "";

  useEffect(() => {
    const el = control?.current;
    if (form || !el) return;
    const owner = el.form;
    const onInvalid = (e: Event) => {
      e.preventDefault(); // no browser bubble
      setNative(validityMessage(el) || el.validationMessage);
      const first = owner
        ? (Array.from(owner.elements) as Validatable[]).find(
            (c) => c.willValidate && !c.validity.valid,
          )
        : el;
      // after the error renders, so the box keeps the shake
      requestAnimationFrame(() => {
        if (!owner) {
          shake(shakeTargetOf(el));
          el.focus();
        } else if (first === el) revealInvalid(owner);
      });
    };
    const onEdit = () => setNative(undefined);
    el.addEventListener("invalid", onInvalid);
    el.addEventListener("input", onEdit);
    owner?.addEventListener("reset", onEdit);
    return () => {
      el.removeEventListener("invalid", onInvalid);
      el.removeEventListener("input", onEdit);
      owner?.removeEventListener("reset", onEdit);
    };
  }, [form, control]);

  const builtIn = formError ? !!(name && form?.builtInFor?.(name)) : !!native;
  const message = formError ?? native;
  const error: string | T | undefined = message && builtIn && hasOwn ? own : message;
  return {
    error,
    clear: () => {
      if (native) setNative(undefined);
      if (name && formError) form?.clear(name);
    },
  };
}

/** True while the surrounding `<Form>`'s async `onSubmit` runs. */
export const useFormSubmitting = () => useContext(FormContext)?.isSubmitting ?? false;
