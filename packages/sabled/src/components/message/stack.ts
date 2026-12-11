/**
 * Stacked layout for message() containers (opt in with `stack: true`):
 * the newest message sits in front, up to two older ones peek out behind it,
 * and hovering or focusing the stack fans it out into the normal list.
 *
 * While stacked the container is a one-cell grid, so every message shares
 * the same anchor and nothing reflows when one arrives or leaves: each place
 * is only a `translate` / `scale` (individual properties, so they compose
 * with the enter/exit `transform`), which the wrapper's transition glides.
 */
const PEEK = 10;
const GAP = 8;
const VISIBLE = 3;

const idOf = (el: HTMLElement) => Number(el.id.replace("message-", "")) || 0;

export const isStacked = (c: HTMLElement) => c.dataset.stack === "true";

const isBottom = (c: HTMLElement) => c.style.flexDirection === "column-reverse";

export function layoutStack(container: HTMLElement) {
  const stacked = isStacked(container);
  const items = (Array.from(container.children) as HTMLElement[])
    .filter((el) => !el.dataset.leaving)
    .sort((a, b) => idOf(b) - idOf(a)); // newest first
  const expanded = container.dataset.expanded === "true";
  const bottom = isBottom(container);
  const sign = bottom ? -1 : 1;
  const h0 = items[0]?.offsetHeight ?? 0;
  let along = 0; // expanded: distance from the anchor so far
  items.forEach((el, i) => {
    const h = el.offsetHeight;
    el.style.gridArea = stacked ? "1 / 1" : "";
    el.style.marginBottom = stacked ? "0px" : "8px";
    el.style.transformOrigin = bottom ? "top center" : "bottom center";
    if (!stacked || i === 0) {
      el.style.translate = "";
      el.style.scale = "";
      el.style.visibility = "";
      el.style.pointerEvents = "auto";
      el.removeAttribute("aria-hidden");
    } else if (expanded) {
      el.style.translate = `0 ${sign * along}px`;
      el.style.scale = "";
      el.style.visibility = "";
      el.style.pointerEvents = "auto";
    } else {
      // line the older one up with the newest, then let it peek out inwards
      el.style.translate = `0 ${sign * (h0 - h + i * PEEK)}px`;
      el.style.scale = String(1 - i * 0.05);
      el.style.visibility = i >= VISIBLE ? "hidden" : "";
      el.style.pointerEvents = i >= VISIBLE ? "none" : "auto";
    }
    along += h + GAP;
  });
}

/**
 * Set whether a container stacks (it follows the newest message's `stack`)
 * and wire hover/focus expansion the first time.
 */
export function setStack(container: HTMLElement, on: boolean) {
  container.dataset.stack = String(on);
  const s = container.style;
  if (on) {
    container.dataset.align ??= s.alignItems;
    s.display = "grid";
    s.justifyItems =
      { "flex-end": "end", "flex-start": "start" }[container.dataset.align] ?? "center";
    s.alignItems = isBottom(container) ? "end" : "start";
  } else if (container.dataset.align !== undefined) {
    s.display = "flex";
    s.justifyItems = "";
    s.alignItems = container.dataset.align;
    delete container.dataset.align;
  }
  if (container.dataset.stackWired) return;
  container.dataset.stackWired = "true";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const set = (v: boolean) => {
    clearTimeout(timer);
    if (container.dataset.expanded === String(v)) return;
    container.dataset.expanded = String(v);
    layoutStack(container);
  };
  // the container itself has pointer-events: none, so listen to what
  // bubbles up from the messages instead of enter/leave; crossing the gap
  // between fanned-out messages leaves them for a moment, so wait a beat
  // before folding back
  const out = (e: Event) =>
    !container.contains((e as PointerEvent | FocusEvent).relatedTarget as Node);
  container.addEventListener("pointerover", () => set(true));
  container.addEventListener("pointerout", (e) => {
    if (!out(e)) return;
    clearTimeout(timer);
    timer = setTimeout(() => set(false), 150);
  });
  container.addEventListener("focusin", () => set(true));
  container.addEventListener("focusout", (e) => out(e) && set(false));
}
