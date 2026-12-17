import { useContext, useEffect, useState, type RefObject } from "react";
import { FormContext } from "../components/form/context";
import { revealInvalid, validityMessage } from "./validity";

type Validatable = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/**
 * In a plain `<form>` (no sabled `<Form>` around), catch the browser's
 * `invalid` event: no bubble, a sabled message instead, the shake, and focus
 * on the first invalid field. Pass the result to `useFieldError`.
 */
export function useNativeInvalid(control: RefObject<Validatable | null>) {
  const inForm = !!useContext(FormContext);
  const [message, setMessage] = useState<string>();

  useEffect(() => {
    const el = control.current;
    if (inForm || !el) return;
    const owner = el.form;
    const onInvalid = (e: Event) => {
      e.preventDefault(); // no browser bubble
      setMessage(validityMessage(el) || el.validationMessage);
      const first = owner
        ? (Array.from(owner.elements) as Validatable[]).find(
            (c) => c.willValidate && !c.validity.valid,
          )
        : el;
      // once, for the first invalid field, after the messages render
      if (first === el) requestAnimationFrame(() => revealInvalid(owner ?? el.parentElement!));
    };
    const onEdit = () => setMessage(undefined);
    el.addEventListener("invalid", onInvalid);
    el.addEventListener("input", onEdit);
    owner?.addEventListener("reset", onEdit);
    return () => {
      el.removeEventListener("invalid", onInvalid);
      el.removeEventListener("input", onEdit);
      owner?.removeEventListener("reset", onEdit);
    };
  }, [inForm, control]);

  return { message, clear: () => message && setMessage(undefined) };
}
