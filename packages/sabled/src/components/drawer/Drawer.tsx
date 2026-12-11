import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useEffect, useId, useRef, useState } from "react";
import Portal from "../../utils/Portal";
import { cx } from "../../utils/cx";
import { lockScroll, unlockScroll } from "../../utils/scrollLock";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { useLatest } from "../../hooks/useLatest";
import { renamed } from "../../utils/deprecate";

export type DrawerPlacement = "left" | "right" | "top" | "bottom";
export type DrawerSize = "sm" | "md" | "lg" | "xl" | "full";
export type DrawerBackdrop = "opaque" | "blur" | "transparent";

/** Inner parts of Drawer that `classNames` can style. */
export type DrawerSlot =
  "backdrop" | "base" | "header" | "title" | "closeButton" | "body" | "footer";

export interface DrawerProps {
  open?: boolean;
  /** @deprecated Use `open`. Removed in 1.0. */
  isOpen?: boolean;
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
  left: "inset-y-0 left-0 max-w-full h-full border-r",
  right: "inset-y-0 right-0 max-w-full h-full border-l",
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
    open: rawIsOpen = false,
    isOpen: legacyIsOpen,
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
  },
  ref,
) {
  const isOpen = renamed("Drawer", "isOpen", "open", legacyIsOpen, rawIsOpen);
  // mounted: in the DOM; shown: in its open pose (drives the transition)
  const [mounted, setMounted] = useState(isOpen);
  const [shown, setShown] = useState(false);
  const [prevOpen, setPrevOpen] = useState(isOpen);
  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen) setMounted(true);
    else setShown(false);
  }

  const panelRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => panelRef.current as HTMLDivElement);
  const titleId = useId();
  const onCloseRef = useLatest(onClose);
  useFocusTrap(panelRef, mounted && isOpen);

  // open: lock scroll and slide in on the next frame
  useEffect(() => {
    if (!isOpen) return;
    lockScroll();
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setShown(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      unlockScroll();
    };
  }, [isOpen]);

  // closed: unmount after sliding out
  useEffect(() => {
    if (isOpen || !mounted) return;
    const t = setTimeout(() => setMounted(false), DURATION);
    return () => clearTimeout(t);
  }, [isOpen, mounted]);

  useEffect(() => {
    if (!isOpen || !closeOnEscape) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, closeOnEscape, onCloseRef]);

  if (!mounted) return null;
  const horizontal = placement === "left" || placement === "right";

  return (
    <Portal>
      <div className="sb fixed inset-0 z-50">
        {/* the backdrop is a mouse convenience; keyboard users have Escape and the close button */}
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <div
          className={cx(
            "absolute inset-0 transition-opacity motion-reduce:transition-none",
            backdropClass[backdrop],
            shown ? "opacity-100" : "opacity-0",
            classNames?.backdrop,
          )}
          style={{ transitionDuration: `${DURATION}ms` }}
          onClick={closeOnOverlayClick ? () => onCloseRef.current() : undefined}
        />
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-label={title ? undefined : ariaLabel}
          className={cx(
            "absolute flex flex-col border-divider bg-content1 text-foreground shadow-xl outline-none",
            "transition-transform ease-out motion-reduce:transition-none",
            position[placement],
            horizontal ? sideSize[size] : edgeSize[size],
            !shown && hiddenPose[placement],
            className,
            classNames?.base,
          )}
          style={{ transitionDuration: `${DURATION}ms` }}
        >
          {(title || showCloseButton) && (
            <div
              className={cx("flex shrink-0 items-center gap-3 px-6 pb-2 pt-5", classNames?.header)}
            >
              {title && (
                <h2
                  id={titleId}
                  className={cx("m-0 flex-1 text-lg font-semibold", classNames?.title)}
                >
                  {title}
                </h2>
              )}
              {showCloseButton && (
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => onCloseRef.current()}
                  className={cx(
                    "sb-press sb-press-sm -mr-2 ml-auto inline-flex size-8 items-center justify-center rounded-lg text-default-500 transition-colors hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus",
                    classNames?.closeButton,
                  )}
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
            className={cx(
              "min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-3 text-small",
              classNames?.body,
            )}
          >
            {children}
          </div>
          {footer && (
            <div
              className={cx(
                "flex shrink-0 items-center justify-end gap-2 border-t border-divider px-6 py-4",
                classNames?.footer,
              )}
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
