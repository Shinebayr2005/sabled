import { useSyncExternalStore } from "react";
import type { mn } from "../locales/mn";

/** Every text Sabled writes itself, by its English original. */
export type LocaleWord = keyof (typeof mn)["words"];

export interface Locale {
  /** Language tag for dates and numbers, such as "mn" or "de-CH". */
  code: string;
  /**
   * The texts, by their English original. `{1}`, `{2}` stand for values and may
   * change places. What is left out stays English.
   */
  words?: Partial<Record<LocaleWord, string>>;
}

let current: Locale | undefined;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const read = () => current;

/**
 * Set the language of Sabled's own texts, and of dates and numbers without a
 * `locale` of their own. Components on the page follow at once.
 *
 *   import { setLocale } from "sabled";
 *   import { mn } from "sabled/locales";
 *   setLocale(mn);
 *
 * Without an argument it goes back to English and the browser's own language.
 */
export function setLocale(locale?: Locale): void {
  current = locale;
  listeners.forEach((listener) => listener());
}

/** The language set for the whole page, if any. */
export const pageLocale = () => current?.code;

/** Draw this component again when the language changes. */
export const useWords = () => useSyncExternalStore(subscribe, read, read);

/** One of Sabled's own texts in the page's language, its values filled in. */
export const t = (text: LocaleWord, ...values: (string | number)[]): string => {
  const own = current?.words?.[text] ?? text;
  return values.length ? own.replace(/\{(\d)\}/g, (_, i) => `${values[i - 1] ?? ""}`) : own;
};
