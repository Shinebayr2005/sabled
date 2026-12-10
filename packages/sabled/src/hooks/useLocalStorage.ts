import { useCallback, useSyncExternalStore } from "react";

const EVENT = "sabled:storage";

/**
 * State saved in localStorage as JSON, shared by every hook with the same key
 * and synced across tabs. Falls back to `initial` on the server, in private
 * mode or when the stored value can't be read.
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const read = useCallback((): string | null => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }, [key]);
  const subscribe = useCallback(
    (cb: () => void) => {
      const on = (e: Event) => {
        const k = (e as StorageEvent).key ?? (e as CustomEvent<string>).detail;
        if (k === key || k === null) cb();
      };
      window.addEventListener("storage", on);
      window.addEventListener(EVENT, on);
      return () => {
        window.removeEventListener("storage", on);
        window.removeEventListener(EVENT, on);
      };
    },
    [key],
  );
  const raw = useSyncExternalStore(subscribe, read, () => null);
  let value = initial;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = initial;
    }
  }
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      let prev = initial;
      const cur = read();
      if (cur !== null) {
        try {
          prev = JSON.parse(cur) as T;
        } catch {
          /* keep initial */
        }
      }
      const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(v));
      } catch {
        /* quota or private mode */
      }
      window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, read],
  );
  const remove = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
  }, [key]);
  return [value, set, remove] as const;
}
