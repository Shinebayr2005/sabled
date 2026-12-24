/**
 * Say something to screen readers. A toast that arrives with its text already
 * inside is not a change to a live region, and NVDA stays silent, so the words
 * go into a region that was on the page before them.
 *
 * The region sits in a closed shadow root: screen readers read it, while page
 * and test queries still find each message once, in the toast itself.
 */
let host: HTMLElement | null = null;
let region: HTMLElement | null = null;

export function announce(text: string) {
  if (!text) return;
  if (!host || !region) {
    host = document.createElement("div");
    host.setAttribute("data-sabled-announcer", "");
    host.style.cssText =
      "position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
    region = document.createElement("div");
    region.setAttribute("aria-live", "polite");
    host.attachShadow({ mode: "closed" }).append(region);
  }
  // the app may have cleared <body>
  if (!host.isConnected) document.body.append(host);
  const line = document.createElement("div");
  line.textContent = text;
  const to = region;
  // a new region needs a moment before screen readers watch it
  setTimeout(() => to.append(line), 100);
  setTimeout(() => line.remove(), 5000);
}

/** A toast's title and description; its buttons are there to be found, not read out. */
export const toastText = (content: HTMLElement | null) =>
  Array.from(content?.children ?? [])
    .filter((el) => !el.querySelector("button, a"))
    .map((el) => el.textContent)
    .filter(Boolean)
    .join(". ");
