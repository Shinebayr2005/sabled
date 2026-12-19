// A tiny History API router: real paths (/components/button#variants) so
// pages and sections can be linked, without a router dependency.
import { createContext, useContext, useEffect, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("popstate", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("popstate", cb);
  };
};

export const InitialPath = createContext("/");
export const languageOf = (path: string) => (/^\/mn(?:\/|$)/.test(path) ? "mn" : "en");
export const stripLang = (path: string) =>
  path.replace(/^\/mn(?=\/|$)/, "").replace(/\/+$/, "") || "/";
export function localize(href: string, lang: "en" | "mn") {
  if (
    lang === "en" ||
    !href.startsWith("/") ||
    href.startsWith("//") ||
    /^\/mn(?:[/?#]|$)/.test(href) ||
    /\.[a-z0-9]+(?:[?#]|$)/i.test(href)
  )
    return href;
  return "/mn" + href.replace(/^\/(?=[?#]|$)/, "");
}
const getPath = () => window.location.pathname;
export function useLocationPath() {
  const initial = useContext(InitialPath);
  return useSyncExternalStore(subscribe, getPath, () => initial);
}
export const usePath = () => stripLang(useLocationPath());

/** Go to `to` ("/components/button" or "/components/button#variants"). */
export function navigate(to: string, { replace = false } = {}) {
  const url = new URL(localize(to, languageOf(getPath())), window.location.href);
  const samePage = url.pathname === window.location.pathname;
  if (url.href !== window.location.href) {
    window.history[replace ? "replaceState" : "pushState"](null, "", url);
  }
  if (!samePage) emit();
  scrollToHash(url.hash, samePage ? "smooth" : "instant");
}

/** Scroll to an element id (after the page has rendered), or to the top. */
export function scrollToHash(hash: string, behavior: ScrollBehavior = "instant") {
  if (!hash) {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const id = decodeURIComponent(hash.slice(1));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // lazy pages may still be loading; a cold load can take seconds, not frames
  const giveUp = performance.now() + 5000;
  const attempt = () => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reduce ? "instant" : behavior, block: "start" });
      if (behavior === "instant") keepAligned(el);
    } else if (performance.now() < giveUp) {
      requestAnimationFrame(attempt);
    }
  };
  requestAnimationFrame(attempt);
}

/**
 * A freshly opened page keeps settling for a moment (lazy code, fonts,
 * demos measuring themselves), which pushes the target down. Re-align it
 * while that happens, and stop as soon as the reader scrolls.
 */
function keepAligned(el: HTMLElement) {
  const top = () => el.getBoundingClientRect().top;
  const target = top();
  const stop = () => {
    clearInterval(timer);
    clearTimeout(end);
    for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) {
      window.removeEventListener(ev, stop);
    }
  };
  const timer = setInterval(() => {
    if (Math.abs(top() - target) > 1) el.scrollIntoView({ behavior: "instant", block: "start" });
  }, 50);
  const end = setTimeout(stop, 1200);
  for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) {
    window.addEventListener(ev, stop, { passive: true });
  }
}

/**
 * Old docs links used the hash (`/#button`). Send them to the new path once,
 * so bookmarks and links from the README keep working.
 */
export function useLegacyHashRedirect(resolve: (id: string) => string | undefined) {
  useEffect(() => {
    if (stripLang(getPath()) !== "/") return;
    const id = window.location.hash.slice(1).toLowerCase();
    const to = id && resolve(id);
    if (to) navigate(to, { replace: true });
  }, [resolve]);
}
