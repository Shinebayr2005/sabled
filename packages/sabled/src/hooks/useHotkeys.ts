import { useEffect } from "react";
import { useLatest } from "./useLatest";
import { isTyping as typing, matchHotkey as match } from "../utils/hotkey";

export type Hotkey = [combo: string, handler: (e: KeyboardEvent) => void];

/** Whether a keyboard event matches a combo like "mod+k", "shift+?", "Escape". `mod` is ⌘ on Apple, Ctrl elsewhere. */
export function matchHotkey(e: KeyboardEvent, combo: string): boolean {
  return match(e, combo);
}

/**
 * Keyboard shortcuts on the document. Ignored while typing in a field unless
 * the tag is listed in `allowIn` (e.g. ["INPUT"]).
 */
export function useHotkeys(keys: Hotkey[], { allowIn = [] as string[], enabled = true } = {}) {
  const latest = useLatest(keys);
  const allow = allowIn.join(",");
  useEffect(() => {
    if (!enabled) return;
    const on = (e: KeyboardEvent) => {
      if (typing(e.target) && !allow.split(",").includes((e.target as HTMLElement).tagName)) return;
      for (const [combo, handler] of latest.current)
        if (matchHotkey(e, combo)) {
          e.preventDefault();
          handler(e);
          return;
        }
    };
    document.addEventListener("keydown", on);
    return () => document.removeEventListener("keydown", on);
  }, [enabled, allow, latest]);
}
