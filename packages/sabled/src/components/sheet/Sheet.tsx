import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import Portal from "../../utils/Portal";
import { cx } from "../../utils/cx";
import { lockScroll, unlockScroll } from "../../utils/scrollLock";
import { topTrap, useFocusTrap } from "../../hooks/useFocusTrap";
import { useLatest } from "../../hooks/useLatest";
import { usePresence } from "../../hooks/usePresence";

export interface SheetProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  /** Text under the title. */
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  /** Max height (CSS). Default "85dvh". */
  maxHeight?: string;
  /** Drag down past this share of the height to close. Default 0.25. */
  closeThreshold?: number;
  /** Close on a backdrop press. Default true. */
  dismissible?: boolean;
  /** Name when there is no title. */
  "aria-label"?: string;
}

/**
 * A bottom sheet for phones: slides up, drags down to close (with a flick
 * or past the threshold), traps focus and closes with Escape. On wide
 * screens it sits centred with a max width.
 */
const Sheet = forwardRef<HTMLDivElement, SheetProps>(
  (
    {
      open,
      onOpenChange,
      title,
      description,
      children,
      footer,
      maxHeight = "85dvh",
      closeThreshold = 0.25,
      dismissible = true,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const id = useId();
    const panel = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => panel.current!, []);
    const p = usePresence(open, 250);
    const [dy, setDy] = useState(0);
    const [dragging, setDragging] = useState(false);
    const close = useLatest(() => onOpenChange(false));
    // one frame at translateY(100%) first, so opening slides up
    const [entered, setEntered] = useState(false);
    if (!open && entered) setEntered(false);
    useEffect(() => {
      if (!open) return;
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)));
      return () => cancelAnimationFrame(r);
    }, [open]);
    useFocusTrap(panel, p.mounted && open);
    useEffect(() => {
      if (!open) return;
      lockScroll();
      const key = (e: KeyboardEvent) => {
        if (e.key !== "Escape" || e.defaultPrevented || e.isComposing) return;
        if (!topTrap(panel.current)) return;
        e.preventDefault();
        close.current();
      };
      document.addEventListener("keydown", key);
      return () => {
        unlockScroll();
        document.removeEventListener("keydown", key);
      };
    }, [open, close]);
    if (!p.mounted) return null;

    const startDrag = (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      const start = e.clientY;
      const t0 = performance.now();
      const h = panel.current?.offsetHeight ?? 1;
      const target = e.currentTarget as HTMLElement;
      target.setPointerCapture?.(e.pointerId);
      setDragging(true);
      let last = 0;
      const move = (ev: PointerEvent) => {
        // resist dragging up, follow dragging down
        const d = ev.clientY - start;
        last = d < 0 ? d / 6 : d;
        setDy(last);
      };
      const up = () => {
        target.removeEventListener("pointermove", move);
        target.removeEventListener("pointerup", up);
        target.removeEventListener("pointercancel", up);
        setDragging(false);
        const v = last / Math.max(1, performance.now() - t0); // px per ms
        setDy(0);
        if (last > h * closeThreshold || v > 0.6) close.current();
      };
      target.addEventListener("pointermove", move);
      target.addEventListener("pointerup", up);
      target.addEventListener("pointercancel", up);
    };

    const shown = open && entered;
    return (
      <Portal>
        <div className="sb fixed inset-0 z-50">
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- Escape closes; this is the pointer path */}
          <div
            className={cx(
              "absolute inset-0 bg-overlay/50 transition-opacity duration-250",
              shown ? "opacity-100" : "opacity-0",
            )}
            onClick={() => dismissible && close.current()}
          />
          <div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? `${id}-t` : undefined}
            aria-describedby={description ? `${id}-d` : undefined}
            aria-label={title ? undefined : (ariaLabel ?? "Sheet")}
            data-state={p.state}
            className={cx(
              "sb-sheet absolute inset-x-0 motion-reduce:!transition-none bottom-0 mx-auto flex w-full max-w-xl flex-col rounded-t-2xl border-x border-t border-default-200 bg-content1 text-foreground shadow-2xl outline-none",
              className,
            )}
            style={{
              maxHeight,
              transform: shown ? `translateY(${Math.max(dy, -24)}px)` : "translateY(100%)",
              transition: dragging ? "none" : "transform 250ms cubic-bezier(.32,.72,0,1)",
            }}
            {...props}
          >
            <div
              className="shrink-0 cursor-grab touch-none px-5 pt-3 pb-2 active:cursor-grabbing"
              onPointerDown={startDrag}
            >
              <div aria-hidden className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-default-300" />
              {title && (
                <h2 id={`${id}-t`} className="m-0 text-lg font-semibold">
                  {title}
                </h2>
              )}
              {description && (
                <p id={`${id}-d`} className="mt-1 mb-0 text-sm text-default-600">
                  {description}
                </p>
              )}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
              {children}
            </div>
            {footer && (
              <div className="flex shrink-0 justify-end gap-2 border-t border-default-200 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                {footer}
              </div>
            )}
          </div>
        </div>
      </Portal>
    );
  },
);
Sheet.displayName = "Sheet";
export default Sheet;
