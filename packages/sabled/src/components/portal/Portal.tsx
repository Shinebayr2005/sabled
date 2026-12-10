import "../../styles/base.css";
import React, { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

export interface PortalProps {
  children: React.ReactNode;
  /** Where to render: an element, a selector, or document.body (default). */
  target?: HTMLElement | string | null;
  /** Render in place instead (e.g. inside a test or a shadow root). */
  disabled?: boolean;
}

/**
 * Renders children elsewhere in the document (default `document.body`),
 * outside overflow and stacking contexts. React events still bubble through
 * the React tree. Renders nothing during SSR, then mounts on the client.
 */
const noop = () => () => {};
const yes = () => true;
const no = () => false;

function Portal({ children, target, disabled = false }: PortalProps) {
  // false on the server and during hydration, true on the client
  const ready = useSyncExternalStore(noop, yes, no);
  if (disabled) return <>{children}</>;
  if (!ready || typeof document === "undefined") return null;
  const node = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  return createPortal(children, node ?? document.body);
}
export default Portal;
