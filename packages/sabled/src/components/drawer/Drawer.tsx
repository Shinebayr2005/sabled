import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useId, useRef, useState } from "react";
import Portal from "../../utils/Portal";
import { cx, merge } from "../../utils/cx";
import { finite } from "../../utils/finite";
import { useAfterOpenChange } from "../../hooks/useAfterOpenChange";
import { useDialog } from "../../hooks/useDialog";
import { useIsomorphicLayoutEffect } from "../../hooks/useFloating";
import { useLatest } from "../../hooks/useLatest";
import { t, useWords } from "../../utils/locale";

export type DrawerPlacement = "left" | "right" | "top" | "bottom";
export type DrawerSize = "sm" | "md" | "lg" | "xl" | "full";
export type DrawerBackdrop = "opaque" | "blur" | "transparent";

/** Inner parts of Drawer that `classNames` can style. */
export type DrawerSlot =
  "backdrop" | "base" | "header" | "title" | "closeButton" | "body" | "footer" | "resizeHandle";

export interface DrawerProps {
  open?: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children?: React.ReactNode;
  /** Actions at the bottom, e.g. Cancel and Save. */
  footer?: React.ReactNode;
  /** The edge it slides in from. */
  placement?: DrawerPlacement;
  /** Width (left/right) or height (top/bottom): a step, or pixels. */
  size?: DrawerSize | number;
  /** Let the user drag the inner edge, or focus it and press the arrow keys. */
  resizable?: boolean;
  /** Starting size, a step or pixels, in place of `size`; a resize then changes it. */
  defaultSize?: DrawerSize | number;
  /** Smallest size in pixels when resizing. */
  minSize?: number;
  /** Largest size in pixels when resizing (never past the screen). */
  maxSize?: number;
  /** Called with the size in pixels while resizing. */
  onResize?: (size: number) => void;
  /** Called with the final size once a drag or key press ends. */
  onResizeEnd?: (size: number) => void;
  backdrop?: DrawerBackdrop;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
  /** Icon of the close button. */
  closeIcon?: React.ReactNode;
  /** Keep the content in the page while closed, so what was typed or scrolled stays. */
  keepMounted?: boolean;
  /** Called once the opening or closing motion has ended. */
  afterOpenChange?: (open: boolean) => void;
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
/** Where the resize handle sits: over the inner edge, mostly outside the panel. */
const handlePlace: Record<DrawerPlacement, string> = {
  left: "inset-y-0 -right-4 w-6 cursor-col-resize",
  right: "inset-y-0 -left-4 w-6 cursor-col-resize",
  top: "inset-x-0 -bottom-4 h-6 cursor-row-resize",
  bottom: "inset-x-0 -top-4 h-6 cursor-row-resize",
};
const gripPlace: Record<DrawerPlacement, string> = {
  left: "right-[13px] top-1/2 h-10 w-1.5 -translate-y-1/2 group-hover:scale-y-125 group-data-dragging:scale-y-125",
  right:
    "left-[13px] top-1/2 h-10 w-1.5 -translate-y-1/2 group-hover:scale-y-125 group-data-dragging:scale-y-125",
  top: "bottom-[13px] left-1/2 h-1.5 w-10 -translate-x-1/2 group-hover:scale-x-125 group-data-dragging:scale-x-125",
  bottom:
    "top-[13px] left-1/2 h-1.5 w-10 -translate-x-1/2 group-hover:scale-x-125 group-data-dragging:scale-x-125",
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
    size: sizeProp = "md",
    resizable = false,
    defaultSize,
    minSize = 200,
    maxSize,
    onResize,
    onResizeEnd,
    backdrop = "opaque",
    closeOnOverlayClick = true,
    closeOnEscape = true,
    showCloseButton = true,
    closeIcon,
    keepMounted = false,
    afterOpenChange,
    "aria-label": ariaLabel,
    className,
    classNames,
    styles,
  },
  ref,
) {
  useWords();
  const panelRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => panelRef.current as HTMLDivElement);
  const titleId = useId();
  const onCloseRef = useLatest(onClose);
  const { mounted, shown } = useDialog(panelRef, isOpen, DURATION, closeOnEscape, onClose);
  useAfterOpenChange(isOpen, mounted, DURATION, afterOpenChange);

  const horizontal = placement === "left" || placement === "right";
  const step: DrawerSize =
    typeof defaultSize === "string" ? defaultSize : typeof sizeProp === "string" ? sizeProp : "md";
  // what the user dragged to; a width means nothing to a drawer that became a height
  const [own, setOwn] = useState<{ horizontal: boolean; px: number } | null>(null);
  const px =
    typeof sizeProp === "number"
      ? finite(sizeProp, 416)
      : own?.horizontal === horizontal
        ? own.px
        : typeof defaultSize === "number" && Number.isFinite(defaultSize)
          ? defaultSize
          : undefined;
  const handleRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ at: number; size: number } | null>(null);
  const resized = useRef(0);
  const [dragging, setDragging] = useState(false);
  const measure = () =>
    (horizontal ? panelRef.current?.offsetWidth : panelRef.current?.offsetHeight) ?? 0;
  const limits = () => {
    // the same room the panel's own max-width leaves beside it
    const screen = horizontal ? window.innerWidth - (step === "full" ? 0 : 48) : window.innerHeight;
    const max = Math.min(finite(maxSize, Infinity), screen);
    return { min: Math.min(finite(minSize, 200), max), max };
  };
  const resizeTo = (next: number) => {
    const { min, max } = limits();
    const value = Math.round(Math.min(max, Math.max(min, next)));
    if (value === resized.current) return;
    resized.current = value;
    setOwn({ horizontal, px: value });
    onResize?.(value);
  };
  // The real size is known only from the page: `size` may be a class, and the
  // screen may cap it. Written to the handle directly, so nothing renders twice.
  useIsomorphicLayoutEffect(() => {
    const handle = handleRef.current;
    if (!handle || !mounted) return;
    const { min, max } = limits();
    handle.setAttribute("aria-valuenow", String(measure()));
    handle.setAttribute("aria-valuemin", String(Math.round(min)));
    handle.setAttribute("aria-valuemax", String(Math.round(max)));
  });
  if (!mounted && !keepMounted) return null;

  // +1 where moving right or down makes the panel larger
  const sign = placement === "left" || placement === "top" ? 1 : -1;
  const pointer = (e: React.PointerEvent) => (horizontal ? e.clientX : e.clientY);
  const endDrag = () => {
    if (!drag.current) return;
    const moved = resized.current !== drag.current.size;
    drag.current = null;
    setDragging(false);
    if (moved) onResizeEnd?.(resized.current);
  };
  const onHandleKey = (e: React.KeyboardEvent) => {
    const now = measure();
    const by = e.shiftKey ? 50 : 10;
    const { min, max } = limits();
    const next = {
      [horizontal ? "ArrowRight" : "ArrowDown"]: now + sign * by,
      [horizontal ? "ArrowLeft" : "ArrowUp"]: now - sign * by,
      Home: min,
      End: max,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    resized.current = now;
    resizeTo(next);
    if (resized.current !== now) onResizeEnd?.(resized.current);
  };

  return (
    <Portal>
      <div
        ref={(el) => {
          el?.toggleAttribute("inert", !isOpen);
        }}
        data-state={isOpen ? "open" : "closed"}
        className="sb fixed inset-0 z-50"
        style={mounted ? undefined : { display: "none" }}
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
              horizontal ? sideSize[step] : edgeSize[step],
              horizontal && (step === "full" ? "max-w-full" : "max-w-[calc(100vw-3rem)]"),
              !shown && hiddenPose[placement],
            ),
            className,
            classNames?.base,
          )}
          style={{
            transitionDuration: `${DURATION}ms`,
            ...(px !== undefined && { [horizontal ? "width" : "height"]: px }),
            ...styles?.base,
          }}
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
                  aria-label={t("Close")}
                  onClick={() => onCloseRef.current()}
                  className={merge(
                    "sb sb-press sb-press-sm -me-2 ms-auto inline-flex size-8 items-center justify-center rounded-lg text-default-500 transition-colors hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus",
                    classNames?.closeButton,
                  )}
                  style={styles?.closeButton}
                >
                  {closeIcon ?? (
                    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
                      <path
                        d="M4 4l8 8m0-8l-8 8"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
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
          {/* last, so opening the drawer focuses its content and not the handle */}
          {resizable && (
            // a focusable separator is a widget (WAI-ARIA window splitter)
            // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
            <div
              ref={handleRef}
              role="separator"
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              aria-label={t("Resize")}
              aria-orientation={horizontal ? "vertical" : "horizontal"}
              aria-valuenow={0}
              data-dragging={dragging || undefined}
              className={merge(
                cx("group absolute touch-none outline-none", handlePlace[placement]),
                classNames?.resizeHandle,
              )}
              style={styles?.resizeHandle}
              onKeyDown={onHandleKey}
              onPointerDown={(e) => {
                if (e.button !== 0 || drag.current) return;
                e.preventDefault(); // no text selection while dragging
                e.currentTarget.setPointerCapture?.(e.pointerId);
                resized.current = measure();
                drag.current = { at: pointer(e), size: resized.current };
                setDragging(true);
              }}
              onPointerMove={(e) => {
                if (drag.current)
                  resizeTo(drag.current.size + sign * (pointer(e) - drag.current.at));
              }}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onLostPointerCapture={endDrag}
            >
              <span
                aria-hidden
                className={cx(
                  "absolute rounded-full bg-default-400 transition-[scale,background-color] duration-150 ease-out motion-reduce:transition-none",
                  "group-hover:bg-default-500 group-data-dragging:bg-primary group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-focus",
                  gripPlace[placement],
                )}
              />
            </div>
          )}
        </div>
      </div>
    </Portal>
  );
});

Drawer.displayName = "Drawer";

export default Drawer;
