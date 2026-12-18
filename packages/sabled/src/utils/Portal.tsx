import React, { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const subscribe = () => () => {};

/**
 * Renders children into document.body, outside any `overflow: hidden` or
 * stacking-context ancestor. React events still bubble through the React
 * tree, so parents (e.g. a Modal) keep receiving them. Renders nothing on the
 * server, and nothing while hydrating server HTML, so a panel that starts
 * open (`defaultOpen`) does not mismatch: it appears in the commit after
 * hydration. A plain client render shows it at once.
 */
const Portal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const client = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  if (!client || typeof document === "undefined") return null;
  return createPortal(children, document.body);
};

export default Portal;
