import { RefObject, useEffect } from "react";

const FOCUSABLE = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "[contenteditable='true']",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

const traps: HTMLElement[] = [];
export const topTrap = (el: HTMLElement | null) => traps[traps.length - 1] === el;
const eligible = (el: HTMLElement) =>
  el.tabIndex >= 0 &&
  !el.matches(":disabled") &&
  !el.closest('[hidden],[inert],[aria-hidden="true"]');

const getFocusable = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(eligible);

// Safari (iOS and macOS) does not focus a button on a tap or click, so the
// control that opened a dialog is often not document.activeElement. The last
// pressed control stands in for it, so focus still returns there on close.
let pressed: { el: HTMLElement; at: number } | null = null;
if (typeof document !== "undefined")
  document.addEventListener(
    "pointerdown",
    (event) => {
      const el = (event.target as Element | null)?.closest?.<HTMLElement>(FOCUSABLE);
      pressed = el ? { el, at: event.timeStamp } : null;
    },
    { capture: true, passive: true },
  );
const opener = () => {
  const active = document.activeElement as HTMLElement | null;
  // Safari moves focus to the pressed control's nearest focusable ancestor
  // (often <body> or a <main tabindex>), never to the control itself.
  const recent =
    pressed && performance.now() - pressed.at < 1000 && pressed.el.isConnected ? pressed.el : null;
  return recent && (!active || (active !== recent && active.contains(recent))) ? recent : active;
};

/**
 * Dialog focus management (WAI-ARIA dialog pattern):
 * - on activate, focus `[data-autofocus]`, else the first focusable element,
 *   else the container itself;
 * - keep Tab / Shift+Tab inside the container;
 * - on deactivate, return focus to the element that had it before, or to the
 *   control just pressed where the browser did not focus it (Safari).
 */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const container = ref.current;
    if (!container) return;

    traps.push(container);
    const previouslyFocused = opener();

    const initial =
      container.querySelector<HTMLElement>("[data-autofocus]") ?? getFocusable(container)[0];
    if (initial) {
      initial.focus({ preventScroll: true });
    } else {
      if (!container.hasAttribute("tabindex")) container.setAttribute("tabindex", "-1");
      container.focus({ preventScroll: true });
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !topTrap(container)) return;
      const focusable = getFocusable(container);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;
      const outside = !container.contains(current);

      if (event.shiftKey && (current === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (current === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      const restore = topTrap(container);
      traps.splice(traps.indexOf(container), 1);
      if (restore && previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [active, ref]);
}
