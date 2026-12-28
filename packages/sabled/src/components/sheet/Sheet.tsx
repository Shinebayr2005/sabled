import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import Portal from "../../utils/Portal";
import { cx, merge } from "../../utils/cx";
import { lockScroll, unlockScroll } from "../../utils/scrollLock";
import { topTrap, useFocusTrap } from "../../hooks/useFocusTrap";
import { useLatest } from "../../hooks/useLatest";
import { usePresence } from "../../hooks/usePresence";
import { t, useWords } from "../../utils/locale";

export interface SheetProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  classNames?: Partial<
    Record<
      | "overlay"
      | "backdrop"
      | "panel"
      | "header"
      | "handle"
      | "title"
      | "description"
      | "body"
      | "footer",
      string
    >
  >;
  styles?: Partial<
    Record<
      | "overlay"
      | "backdrop"
      | "panel"
      | "header"
      | "handle"
      | "title"
      | "description"
      | "body"
      | "footer",
      React.CSSProperties
    >
  >;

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
      classNames,
      styles,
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
    useWords();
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
        <div
          className={merge("sb fixed inset-0 z-50", classNames?.overlay)}
          style={styles?.overlay}
        >
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- Escape closes; this is the pointer path */}
          <div
            className={merge(
              cx(
                "absolute inset-0 bg-overlay/50 transition-opacity duration-250",
                shown ? "opacity-100" : "opacity-0",
              ),
              classNames?.backdrop,
            )}
            style={styles?.backdrop}
            onClick={() => dismissible && close.current()}
          />
          <div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? `${id}-t` : undefined}
            aria-describedby={description ? `${id}-d` : undefined}
            aria-label={title ? undefined : (ariaLabel ?? t("Sheet"))}
            data-state={p.state}
            className={merge(
              "sb-sheet absolute inset-x-0 motion-reduce:!transition-none bottom-0 mx-auto flex w-full max-w-xl flex-col rounded-t-2xl border-x border-t border-default-200 bg-content1 text-foreground shadow-2xl outline-none",
              className,
              classNames?.panel,
            )}
            style={{
              maxHeight,
              transform: shown ? `translateY(${Math.max(dy, -24)}px)` : "translateY(100%)",
              transition: dragging ? "none" : "transform 250ms cubic-bezier(.32,.72,0,1)",
              ...styles?.panel,
            }}
            {...props}
          >
            <div
              className={merge(
                "shrink-0 cursor-grab touch-none px-5 pt-3 pb-2 active:cursor-grabbing",
                classNames?.header,
              )}
              style={styles?.header}
              onPointerDown={startDrag}
            >
              <div
                aria-hidden
                className={merge(
                  "mx-auto mb-3 h-1.5 w-10 rounded-full bg-default-300",
                  classNames?.handle,
                )}
                style={styles?.handle}
              />
              {title && (
                <h2
                  id={`${id}-t`}
                  className={merge("m-0 text-lg font-semibold", classNames?.title)}
                  style={styles?.title}
                >
                  {title}
                </h2>
              )}
              {description && (
                <p
                  id={`${id}-d`}
                  className={merge("mt-1 mb-0 text-sm text-default-600", classNames?.description)}
                  style={styles?.description}
                >
                  {description}
                </p>
              )}
            </div>
            <div
              className={merge(
                "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5",
                classNames?.body,
              )}
              style={styles?.body}
            >
              {children}
            </div>
            {footer && (
              <div
                className={merge(
                  "flex shrink-0 justify-end gap-2 border-t border-default-200 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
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
  },
);
Sheet.displayName = "Sheet";
export default Sheet;
