/**
 * Page scroll lock shared by every overlay (Modal, confirm, future Drawer):
 * a counter, so nested overlays lock once and unlock when the last closes.
 * The scrollbar's width is added as padding while locked, so the page
 * doesn't jump sideways when the scrollbar disappears.
 */
let count = 0;
let saved: { overflow: string; paddingRight: string } | null = null;

export function lockScroll(): void {
  if (typeof document === "undefined") return;
  if (count++ > 0) return;
  const body = document.body;
  const scrollbar = window.innerWidth - document.documentElement.clientWidth;
  saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
  if (scrollbar > 0) {
    const current = parseFloat(getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${current + scrollbar}px`;
  }
  body.style.overflow = "hidden";
}

export function unlockScroll(): void {
  if (typeof document === "undefined" || count === 0) return;
  if (--count > 0) return;
  if (saved) {
    document.body.style.overflow = saved.overflow;
    document.body.style.paddingRight = saved.paddingRight;
    saved = null;
  }
}
