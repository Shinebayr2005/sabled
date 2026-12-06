// The page theme (`class="dark"` on <html>) as a React value, so components
// such as Example can follow the header's light/dark switch.
import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
};

const isDark = () => document.documentElement.classList.contains("dark");

export const usePageDark = () => useSyncExternalStore(subscribe, isDark, () => false);
