import React, { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { createRoot, type Root } from "react-dom/client";

/**
 * One React root for everything sabled renders imperatively (message(),
 * confirm(), future notification/drawer). Each item is a portal into its own
 * container element, so callers keep full control of where it sits in the
 * DOM, but React work happens in a single root instead of one per item.
 */
type Entry = { container: HTMLElement; node: React.ReactNode };

const entries = new Map<number, Entry>();
const listeners = new Set<() => void>();
let snapshot: [number, Entry][] = [];
let nextId = 0;
let root: Root | null = null;
let rootEl: HTMLElement | null = null;

const emit = () => {
  snapshot = Array.from(entries);
  listeners.forEach((l) => l());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

function Host() {
  const items = useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => snapshot,
  );
  return <>{items.map(([id, e]) => createPortal(e.node, e.container, String(id)))}</>;
}

const ensureRoot = () => {
  if (root && rootEl) {
    // the app may have cleared <body>; put the host element back
    if (!rootEl.isConnected) document.body.appendChild(rootEl);
    return;
  }
  rootEl = document.createElement("div");
  rootEl.setAttribute("data-sabled-host", "");
  rootEl.hidden = true;
  document.body.appendChild(rootEl);
  root = createRoot(rootEl);
  root.render(<Host />);
};

export interface HostHandle {
  render(node: React.ReactNode): void;
  unmount(): void;
}

/** Render `node` into `container` through the shared root. */
export function mountInHost(container: HTMLElement, node?: React.ReactNode): HostHandle {
  ensureRoot();
  const id = ++nextId;
  entries.set(id, { container, node: node ?? null });
  emit();
  return {
    render(next) {
      if (!entries.has(id)) return;
      entries.set(id, { container, node: next });
      emit();
    },
    unmount() {
      if (entries.delete(id)) emit();
    },
  };
}
