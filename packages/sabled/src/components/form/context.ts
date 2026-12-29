import { createContext, useContext, useEffect, useRef } from "react";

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

/**
 * A field's error to show: from a surrounding `<Form>`, or the browser's own
 * check in a plain `<form>` (`native`, from useNativeInvalid). The field's own
 * `errorMessage` replaces a built-in message; validate() and server errors win.
 */
export function useFieldError<T>(
  name: string | undefined,
  own?: T,
  native?: { message?: string; clear: () => void },
  /** The field's value: when it changes from outside, its error no longer holds. */
  value?: unknown,
) {
  const form = useContext(FormContext);
  const formError = name && form ? form.errorFor(name) : undefined;
  const builtIn = formError ? !!(name && form?.builtInFor?.(name)) : !!native?.message;
  const message = formError ?? native?.message;
  const hasOwn = own != null && (own as unknown) !== "";
  const error: string | T | undefined = message && builtIn && hasOwn ? own : message;
  const clear = () => {
    native?.clear();
    if (name && formError) form?.clear(name);
  };
  // compared by content: a parent may build the same date or list anew on each render
  const content = typeof value === "object" && value ? JSON.stringify(value) : value;
  const last = useRef({ content, message });
  useEffect(() => {
    const before = last.current;
    last.current = { content, message };
    // an error that came together with the new value is about that value
    if (before.message && before.message === message && !Object.is(before.content, content))
      clear();
  });
  return { error, clear };
}

/** True while the surrounding `<Form>`'s async `onSubmit` runs. */
export const useFormSubmitting = () => useContext(FormContext)?.isSubmitting ?? false;
