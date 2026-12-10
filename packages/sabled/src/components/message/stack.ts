/**
 * Stacked layout for message() containers (opt in with `stack: true`):
 * the newest message sits in front, up to two older ones peek out behind it,
 * and hovering or focusing the stack fans it out into the normal list.
 * Uses the individual `translate` / `scale` properties so it composes with
 * the enter/exit `transform` animations.
 */
const PEEK = 10;
const VISIBLE = 3;

const idOf = (el: HTMLElement) => Number(el.id.replace("message-", "")) || 0;

export const isStacked = (c: HTMLElement) => c.dataset.stack === "true";

export function layoutStack(container: HTMLElement) {
  const items = (Array.from(container.children) as HTMLElement[])
    .filter((el) => !el.dataset.leaving)
    .sort((a, b) => idOf(b) - idOf(a)); // newest first
  const expanded = container.dataset.expanded === "true";
  const bottom = container.style.flexDirection === "column-reverse";
  const newest = items[0];
  items.forEach((el, i) => {
    el.style.transformOrigin = bottom ? "top center" : "bottom center";
    if (!isStacked(container) || expanded || i === 0) {
      el.style.translate = "";
      el.style.scale = "";
      el.style.visibility = "";
      el.style.pointerEvents = "auto";
      el.removeAttribute("aria-hidden");
      return;
    }
    // line the older one up with the newest, then let it peek out inwards
    const dy = bottom
      ? newest.offsetTop - el.offsetTop - i * PEEK
      : newest.offsetTop + newest.offsetHeight - (el.offsetTop + el.offsetHeight) + i * PEEK;
    el.style.translate = `0 ${dy}px`;
    el.style.scale = String(1 - i * 0.05);
    el.style.visibility = i >= VISIBLE ? "hidden" : "";
    el.style.pointerEvents = i >= VISIBLE ? "none" : "auto";
  });
}

/**
 * Set whether a container stacks (it follows the newest message's `stack`)
 * and wire hover/focus expansion the first time.
 */
export function setStack(container: HTMLElement, on: boolean) {
  container.dataset.stack = String(on);
  if (container.dataset.stackWired) return;
  container.dataset.stackWired = "true";
  const set = (v: boolean) => {
    container.dataset.expanded = String(v);
    layoutStack(container);
  };
  // the container itself has pointer-events: none, so listen to what
  // bubbles up from the messages instead of enter/leave
  const out = (e: Event) =>
    !container.contains((e as PointerEvent | FocusEvent).relatedTarget as Node);
  container.addEventListener(
    "pointerover",
    () => container.dataset.expanded !== "true" && set(true),
  );
  container.addEventListener("pointerout", (e) => out(e) && set(false));
  container.addEventListener("focusin", () => set(true));
  container.addEventListener("focusout", (e) => out(e) && set(false));
}
