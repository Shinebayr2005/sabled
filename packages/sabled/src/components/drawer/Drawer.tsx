import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useId, useRef } from "react";
import Portal from "../../utils/Portal";
import { cx, merge } from "../../utils/cx";
import { useDialog } from "../../hooks/useDialog";
import { useLatest } from "../../hooks/useLatest";

export type DrawerPlacement = "left" | "right" | "top" | "bottom";
export type DrawerSize = "sm" | "md" | "lg" | "xl" | "full";
export type DrawerBackdrop = "opaque" | "blur" | "transparent";

/** Inner parts of Drawer that `classNames` can style. */
export type DrawerSlot =
  "backdrop" | "base" | "header" | "title" | "closeButton" | "body" | "footer";

export interface DrawerProps {
  open?: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children?: React.ReactNode;
  /** Actions at the bottom, e.g. Cancel and Save. */
  footer?: React.ReactNode;
  /** The edge it slides in from. */
  placement?: DrawerPlacement;
  /** Width (left/right) or height (top/bottom). */
  size?: DrawerSize;
  backdrop?: DrawerBackdrop;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
  /** Accessible name when there is no `title`. */
  "aria-label"?: string;
  className?: string;
  /** Extra classes for inner parts (`className` styles the panel). */
  classNames?: Partial<Record<DrawerSlot, string>>;
  styles?: Partial<Record<DrawerSlot, React.CSSProperties>>;
}

const DURATION = 250;

const sideSize: Record<DrawerSize, string> = {
  sm: "w-80",
  md: "w-[26rem]",
  lg: "w-[36rem]",
  xl: "w-[48rem]",
  full: "w-screen",
};
const edgeSize: Record<DrawerSize, string> = {
  sm: "h-[30vh]",
  md: "h-[45vh]",
  lg: "h-[60vh]",
  xl: "h-[80vh]",
  full: "h-dvh",
};
const position: Record<DrawerPlacement, string> = {
  left: "inset-y-0 left-0 h-full border-r",
  right: "inset-y-0 right-0 h-full border-l",
  top: "inset-x-0 top-0 w-full max-h-full border-b",
  bottom: "inset-x-0 bottom-0 w-full max-h-full border-t",
};
const hiddenPose: Record<DrawerPlacement, string> = {
  left: "-translate-x-full",
  right: "translate-x-full",
  top: "-translate-y-full",
  bottom: "translate-y-full",
};
const backdropClass: Record<DrawerBackdrop, string> = {
  opaque: "bg-overlay/50",
  blur: "bg-overlay/40 backdrop-blur-sm",
  transparent: "bg-transparent",
};

/** A panel that slides in from an edge, for details, filters or a form beside the page. */
const Drawer = forwardRef<HTMLDivElement, DrawerProps>(function Drawer(
  {
    open: isOpen = false,
    onClose,
    title,
    children,
    footer,
    placement = "right",
    size = "md",
    backdrop = "opaque",
    closeOnOverlayClick = true,
    closeOnEscape = true,
    showCloseButton = true,
    "aria-label": ariaLabel,
    className,
    classNames,
    styles,
  },
  ref,
) {
  const panelRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => panelRef.current as HTMLDivElement);
  const titleId = useId();
  const onCloseRef = useLatest(onClose);
  const { mounted, shown } = useDialog(panelRef, isOpen, DURATION, closeOnEscape, onClose);
  if (!mounted) return null;
  const horizontal = placement === "left" || placement === "right";

  return (
    <Portal>
      <div
        ref={(el) => {
          el?.toggleAttribute("inert", !isOpen);
        }}
        data-state={isOpen ? "open" : "closed"}
        className="sb fixed inset-0 z-50"
      >
        {/* the backdrop is a mouse convenience; keyboard users have Escape and the close button */}
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <div
          className={merge(
            cx(
              "absolute inset-0 transition-opacity motion-reduce:transition-none",
              backdropClass[backdrop],
              shown ? "opacity-100" : "opacity-0",
            ),
            classNames?.backdrop,
          )}
          style={{ transitionDuration: `${DURATION}ms`, ...styles?.backdrop }}
          onClick={closeOnOverlayClick ? () => onCloseRef.current() : undefined}
        />
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-label={title ? undefined : ariaLabel}
          className={merge(
            cx(
              "absolute flex flex-col border-divider bg-content1 text-foreground shadow-xl outline-none",
              "transition-transform ease-out motion-reduce:transition-none",
              position[placement],
              horizontal ? sideSize[size] : edgeSize[size],
              horizontal && (size === "full" ? "max-w-full" : "max-w-[calc(100vw-3rem)]"),
              !shown && hiddenPose[placement],
            ),
            className,
            classNames?.base,
          )}
          style={{ transitionDuration: `${DURATION}ms`, ...styles?.base }}
        >
          {(title || showCloseButton) && (
            <div
              className={merge(
                "flex shrink-0 items-center gap-3 px-6 pb-2 pt-5",
                classNames?.header,
              )}
              style={styles?.header}
            >
              {title && (
                <h2
                  id={titleId}
                  className={merge("m-0 min-w-0 flex-1 text-lg font-semibold", classNames?.title)}
                  style={styles?.title}
                >
                  {title}
                </h2>
              )}
              {showCloseButton && (
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => onCloseRef.current()}
                  className={merge(
                    "sb sb-press sb-press-sm -me-2 ms-auto inline-flex size-8 items-center justify-center rounded-lg text-default-500 transition-colors hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus",
                    classNames?.closeButton,
                  )}
                  style={styles?.closeButton}
                >
                  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
                    <path
                      d="M4 4l8 8m0-8l-8 8"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </div>
          )}
          <div
            className={merge(
              "min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-3 text-small",
              classNames?.body,
            )}
            style={styles?.body}
          >
            {children}
          </div>
          {footer && (
            <div
              className={merge(
                "flex shrink-0 items-center justify-end gap-2 border-t border-divider px-6 py-4",
                classNames?.footer,
              )}
              style={styles?.footer}
            >
              {footer}
            </div>
          )}
        </div>
      </div>
    </Portal>
  );
});

Drawer.displayName = "Drawer";

export default Drawer;
