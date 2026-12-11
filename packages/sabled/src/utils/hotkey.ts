/**
 * Keyboard shortcuts written as text: "mod+k", "shift+d", "?", "⌘⇧P".
 * `mod` is ⌘ on Apple devices and Ctrl elsewhere. Letters and digits also
 * match by physical key, so shortcuts keep working on other layouts
 * (Cyrillic, Greek…) where the K key types "к".
 */

export interface ParsedHotkey {
  key: string;
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  shift: boolean;
  alt: boolean;
}

export const isMac = () =>
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

const SYMBOLS: Record<string, string> = { "⌘": "mod", "⇧": "shift", "⌥": "alt", "⌃": "ctrl" };
const NAMES: Record<string, string> = {
  cmd: "meta",
  command: "meta",
  control: "ctrl",
  option: "alt",
  esc: "escape",
  return: "enter",
  space: " ",
};

export function parseHotkey(text: string): ParsedHotkey {
  // "⌘⇧P" → "mod+shift+p"
  let s = text.trim();
  for (const [sym, name] of Object.entries(SYMBOLS)) s = s.split(sym).join(`${name}+`);
  const parts = s
    .toLowerCase()
    .split("+")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => NAMES[p] ?? p);
  // a lone "+" key ("mod++")
  const key = text.endsWith("++") ? "+" : (parts.pop() ?? "");
  return {
    key,
    mod: parts.includes("mod"),
    ctrl: parts.includes("ctrl"),
    meta: parts.includes("meta"),
    shift: parts.includes("shift"),
    alt: parts.includes("alt"),
  };
}

/** The key a physical key types on a US layout: KeyK → "k", Digit1 → "1". */
const codeKey = (code: string) =>
  code.startsWith("Key")
    ? code.slice(3).toLowerCase()
    : code.startsWith("Digit")
      ? code.slice(5)
      : "";

export function matchHotkey(e: KeyboardEvent, hk: ParsedHotkey | string): boolean {
  const h = typeof hk === "string" ? parseHotkey(hk) : hk;
  const mac = isMac();
  const wantMeta = h.meta || (h.mod && mac);
  const wantCtrl = h.ctrl || (h.mod && !mac);
  if (e.metaKey !== wantMeta || e.ctrlKey !== wantCtrl || e.altKey !== h.alt) return false;
  const key = e.key.toLowerCase();
  // "?" and other shifted symbols are written without "shift"
  const symbol = h.key.length === 1 && !/[a-z0-9]/.test(h.key);
  if (!symbol && e.shiftKey !== h.shift) return false;
  return key === h.key || codeKey(e.code) === h.key;
}

/** "mod+shift+p" → "⌘⇧P" on Apple devices, "Ctrl+Shift+P" elsewhere. */
export function formatHotkey(text: string): string {
  const h = parseHotkey(text);
  const mac = isMac();
  const key =
    h.key === " "
      ? "Space"
      : h.key.length === 1
        ? h.key.toUpperCase()
        : h.key[0].toUpperCase() + h.key.slice(1);
  if (mac)
    return (
      (h.ctrl ? "⌃" : "") +
      (h.alt ? "⌥" : "") +
      (h.shift ? "⇧" : "") +
      (h.mod || h.meta ? "⌘" : "") +
      key
    );
  return [
    h.mod || h.ctrl ? "Ctrl" : "",
    h.meta ? "Win" : "",
    h.alt ? "Alt" : "",
    h.shift ? "Shift" : "",
    key,
  ]
    .filter(Boolean)
    .join("+");
}

/** Focus is in a text field, where a plain letter should type, not run a shortcut. */
export function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  if (el.isContentEditable) return true;
  if (el.tagName === "TEXTAREA" || el.tagName === "SELECT") return true;
  if (el.tagName !== "INPUT") return false;
  const type = (el as HTMLInputElement).type;
  return !["checkbox", "radio", "button", "submit", "reset", "range", "color", "file"].includes(
    type,
  );
}

/** Whether a shortcut is safe to run while typing: it uses Ctrl, ⌘ or Alt. */
export const hasModifier = (h: ParsedHotkey) => h.mod || h.ctrl || h.meta || h.alt;
