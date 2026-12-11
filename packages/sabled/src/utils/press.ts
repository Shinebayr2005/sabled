/**
 * Press depth from the element's width: about 4px of travel, never deeper
 * than 0.97, so a full-width button sinks as much as a short one. Written to
 * --sb-press, which .sb-press (base.css) reads while :active.
 */
export const setPressDepth = (el: HTMLElement) => {
  const w = el.offsetWidth;
  if (w) el.style.setProperty("--sb-press", String(1 - Math.min(0.03, 4 / w)));
};
