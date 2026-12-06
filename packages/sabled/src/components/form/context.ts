import { createContext, useContext } from "react";

export interface FormContextValue {
  /** Error message for a field name, if any. */
  errorFor: (name: string) => string | undefined;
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

/** True while the surrounding `<Form>`'s async `onSubmit` runs. */
export const useFormSubmitting = () => useContext(FormContext)?.isSubmitting ?? false;
