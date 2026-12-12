import { useEffect, type RefObject } from "react";
import { useLatest } from "./useLatest";

/**
 * Run `reset` when the form around `ref` is reset (a `type="reset"` button or
 * `form.reset()`). Native inputs go back to their defaults by themselves; a
 * field that keeps its value in React state needs this to do the same.
 */
export function useFormReset(ref: RefObject<Element | null>, reset: () => void) {
  const latest = useLatest(reset);
  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    // after the browser has reset the native controls
    const on = () => setTimeout(() => latest.current());
    form.addEventListener("reset", on);
    return () => form.removeEventListener("reset", on);
  }, [ref, latest]);
}
