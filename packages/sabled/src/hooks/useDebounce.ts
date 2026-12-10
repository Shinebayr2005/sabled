import { useCallback, useEffect, useRef, useState } from "react";
import { useLatest } from "./useLatest";

/** `value`, but only after it stopped changing for `delay` ms (e.g. a search box). */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [out, setOut] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setOut(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);
  return out;
}

/** A debounced callback: `const [save, { cancel, flush }] = useDebouncedCallback(fn, 500)`. */
export function useDebouncedCallback<A extends unknown[]>(fn: (...args: A) => void, delay = 300) {
  const latest = useLatest(fn);
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef<A | null>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const cancel = useCallback(() => {
    window.clearTimeout(timer.current);
    pending.current = null;
  }, []);
  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    const a = pending.current;
    pending.current = null;
    if (a) latest.current(...a);
  }, [latest]);
  const run = useCallback(
    (...args: A) => {
      pending.current = args;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(flush, delay);
    },
    [delay, flush],
  );
  return [run, { cancel, flush }] as const;
}

/** A callback that runs at most once every `interval` ms (first call at once, last call kept). */
export function useThrottledCallback<A extends unknown[]>(
  fn: (...args: A) => void,
  interval = 100,
) {
  const latest = useLatest(fn);
  const last = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return useCallback(
    (...args: A) => {
      const wait = interval - (Date.now() - last.current);
      window.clearTimeout(timer.current);
      if (wait <= 0) {
        last.current = Date.now();
        latest.current(...args);
      } else
        timer.current = window.setTimeout(() => {
          last.current = Date.now();
          latest.current(...args);
        }, wait);
    },
    [interval, latest],
  );
}
