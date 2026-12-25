import React, { useEffect, useRef } from "react";
import { useFormReset } from "../hooks/useFormReset";

/** Invisible, but still a real input: the browser validates it and the Form reads it. */
const standIn: React.CSSProperties = {
  position: "absolute",
  left: 0,
  bottom: 0,
  width: 1,
  height: 1,
  opacity: 0,
  pointerEvents: "none",
};

/**
 * What a custom field hands to a surrounding form: one entry per value (like
 * a native field), plus a stand-in the browser checks `required` on, since an
 * `<input type="hidden">` is never validated. A multi-value field's stand-in
 * carries the name in `data-form-name`, so it is checked but not submitted.
 */
export function FormValue({
  name,
  value,
  required = false,
  disabled = false,
  onReset,
  id,
  error = "",
}: {
  /** Why the field can't be submitted as it is; blocks the form until it is gone. */
  error?: string;
  /** Put the field back to its default when the form is reset. */
  onReset?: () => void;
  id?: string;
  name?: string;
  value: string | readonly string[] | null | undefined;
  required?: boolean;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useFormReset(ref, () => onReset?.());
  useEffect(() => ref.current?.setCustomValidity(error), [error]);
  if (!name && !required) return null;
  const multi = Array.isArray(value);
  const list: readonly string[] = multi ? value : value ? [value as string] : [];
  return (
    <>
      {name &&
        multi &&
        list.map((v, i) => (
          <input key={i} type="hidden" name={name} value={v} disabled={disabled} />
        ))}
      <input
        ref={ref}
        id={id}
        tabIndex={-1}
        aria-hidden
        name={multi ? undefined : name}
        data-form-name={multi ? name : undefined}
        required={required}
        disabled={disabled}
        value={list.join(",")}
        onChange={() => {}}
        style={standIn}
      />
    </>
  );
}
