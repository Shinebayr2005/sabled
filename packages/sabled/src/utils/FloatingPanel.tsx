import "../styles/float.css";
import React, { forwardRef, useImperativeHandle, useRef } from "react";
import Portal from "./Portal";
import { merge } from "./cx";
import { useDismiss } from "../hooks/useDismiss";
import { useFloating, type FloatingPlacement } from "../hooks/useFloating";
import { usePresence } from "../hooks/usePresence";
import { inert } from "./inert";

export interface FloatingPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  open: boolean;
  /** The element the panel attaches to. */
  anchor: React.RefObject<HTMLElement | null>;
  /** Elements whose clicks don't count as "outside" (besides anchor and panel). */
  inside?: React.RefObject<HTMLElement | null>[];
  onDismiss?: (reason: "escape" | "outside") => void;
  placement?: FloatingPlacement;
  offset?: number;
  /** As wide as the anchor (at least). */
  matchWidth?: boolean;
}

/**
 * The floating box used by pickers and comboboxes: portalled, positioned
 * against its anchor (follows scroll), animated in and out, dismissed by
 * Escape or an outside press. Internal.
 */
export const FloatingPanel = forwardRef<HTMLDivElement, FloatingPanelProps>(
  (
    {
      open,
      anchor,
      inside = [],
      onDismiss,
      placement = "bottom-start",
      offset = 4,
      matchWidth = false,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const panel = useRef<HTMLDivElement>(null);
    const presence = usePresence(open);
    // no dependency list: the panel mounts and unmounts with presence, so the ref
    // must be handed out again after each render (an empty list kept the null of
    // the closed first render, and pickers could not focus into the panel)
    useImperativeHandle(ref, () => panel.current!);
    const { style: floatStyle, side } = useFloating(
      anchor,
      panel,
      presence.mounted,
      placement,
      offset,
    );
    useDismiss(open, [anchor, panel, ...inside], (r) => onDismiss?.(r));
    if (!presence.mounted) return null;
    return (
      <Portal>
        <div
          ref={panel}
          data-state={presence.state}
          inert={inert(presence.state === "closed")}
          data-side={side}
          className={merge(
            "sb sb-float z-[1000] overflow-hidden rounded-xl border border-default-200 bg-content1 text-small text-foreground shadow-large",
            className,
          )}
          style={{
            ...floatStyle,
            maxWidth: "calc(100vw - 16px)",
            minWidth:
              matchWidth && anchor.current
                ? `min(${anchor.current.offsetWidth}px, calc(100vw - 16px))`
                : undefined,
            ...style,
          }}
          {...props}
        >
          {children}
        </div>
      </Portal>
    );
  },
);
FloatingPanel.displayName = "FloatingPanel";
