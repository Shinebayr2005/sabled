import { useId, useState, useSyncExternalStore } from "react";

const noop = () => () => {};
const yes = () => true;
const no = () => false;

const now = () => {
  const d = new Date();
  return [d.getFullYear(), d.getMonth(), d.getDate()].join();
};

/**
 * Midnight today. The server may have another today: a static page can be
 * weeks old, and a server lives in another time zone. So it leaves its day in
 * the HTML (put `mark` on an element as `data-sb-today`), the browser hydrates
 * with that day, then goes on with its own.
 */
export function useToday(): [today: Date, mark: string | undefined] {
  const id = useId() + "=";
  const [own] = useState(now);
  // false on the server and during hydration, true on the client
  const live = useSyncExternalStore(noop, yes, no);
  const left =
    !live && typeof document !== "undefined"
      ? document.querySelector<HTMLElement>(`[data-sb-today^="${id}"]`)?.dataset.sbToday
      : undefined;
  const day = left ? left.slice(id.length) : own;
  const [y, m, d] = day.split(",").map(Number);
  return [new Date(y, m, d), live ? undefined : id + day];
}
