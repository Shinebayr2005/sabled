let staticCss: boolean | undefined;

/**
 * Inject one stylesheet into <head> (used by every compiled .css module).
 *
 * Sheets are prepended, so the host app's own CSS comes later in the
 * document and wins over sabled's at equal specificity. Each module runs
 * once, so every sheet is injected once. No-op during server rendering, and
 * when the app already loads the static `sabled/styles.css` (it sets the
 * --sb-static-css marker).
 */
export default function injectStyle(css: string): void {
  if (typeof document === "undefined") return;
  if (staticCss === undefined) {
    staticCss =
      getComputedStyle(document.documentElement).getPropertyValue("--sb-static-css").trim() === "1";
  }
  if (staticCss) return;
  const style = document.createElement("style");
  style.setAttribute("data-sabled", "");
  style.textContent = css;
  document.head.prepend(style);
}
