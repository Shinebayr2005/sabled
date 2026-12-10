import { useEffect } from "react";
import { useLatest } from "./useLatest";

export type Hotkey = [combo: string, handler: (e: KeyboardEvent) => void];

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

/** Whether a keyboard event matches a combo like "mod+k", "shift+?", "Escape". `mod` is ⌘ on Apple, Ctrl elsewhere. */
export function matchHotkey(e: KeyboardEvent, combo: string): boolean {
  const parts = combo
    .toLowerCase()
    .split("+")
    .map((p) => p.trim());
  const key = parts.pop()!;
  const want = { ctrl: false, meta: false, alt: false, shift: false };
  for (const p of parts) {
    if (p === "mod") want[isMac() ? "meta" : "ctrl"] = true;
    else if (p === "cmd" || p === "meta") want.meta = true;
    else if (p === "ctrl" || p === "control") want.ctrl = true;
    else if (p === "alt" || p === "option") want.alt = true;
    else if (p === "shift") want.shift = true;
  }
  if (e.ctrlKey !== want.ctrl || e.metaKey !== want.meta || e.altKey !== want.alt) return false;
  const k = e.key.toLowerCase();
  // symbols such as "?" already imply shift
  if (want.shift !== e.shiftKey && !(key.length === 1 && !/[a-z0-9]/.test(key))) return false;
  return k === key || (key === "space" && k === " ") || e.code.toLowerCase() === `key${key}`;
}

const typing = (t: EventTarget | null) => {
  const el = t as HTMLElement | null;
  return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
};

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
