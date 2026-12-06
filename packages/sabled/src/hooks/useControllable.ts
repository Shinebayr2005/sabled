import { useCallback, useState } from "react";
import { useLatest } from "./useLatest";

/**
 * State that the parent may control (`value` given) or leave to us
 * (`defaultValue`). `onChange` fires either way.
 */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const onChangeRef = useLatest(onChange);

  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChangeRef.current?.(next);
    },
    [controlled, onChangeRef],
  );
  return [current, set];
}
