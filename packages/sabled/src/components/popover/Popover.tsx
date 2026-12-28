import "../../styles/base.css";
import "../../styles/float.css";
import "./styles.css";
import React, { useEffect, useId, useRef } from "react";
import Portal from "../../utils/Portal";
import { cx, merge } from "../../utils/cx";
import { useAfterOpenChange } from "../../hooks/useAfterOpenChange";
import { useControllable } from "../../hooks/useControllable";
import { useDismiss } from "../../hooks/useDismiss";
import { useFloating, type FloatingPlacement } from "../../hooks/useFloating";
import { usePresence } from "../../hooks/usePresence";
import { inert } from "../../utils/inert";

export type PopoverPlacement = FloatingPlacement;
export type PopoverTrigger = "click" | "hover";
export type PopoverRadius = "none" | "sm" | "md" | "lg";

/** Inner parts of Popover that `classNames` can style. */
export type PopoverSlot = "base" | "trigger" | "title" | "content";

export interface PopoverProps {
  /** The element that opens the popover, usually a Button. */
  children: React.ReactElement;
  /** What the popover shows. Can hold links, forms and buttons. */
  content: React.ReactNode;
  /** Heading of the popover; also its accessible name. */
  title?: React.ReactNode;
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Preferred side; flips when there isn't room. */
  placement?: PopoverPlacement;
  /** Distance from the trigger, in pixels. */
  offset?: number;
  /** Open on click (default) or on hover and focus. */
  trigger?: PopoverTrigger;
  /** Hover only: ms before closing, so the pointer can reach the popover. */
  closeDelay?: number;
  radius?: PopoverRadius;
  /** Draw an arrow pointing at the trigger. */
  showArrow?: boolean;
  disabled?: boolean;
  /** Keep the content in the page while closed, so what was typed or scrolled stays. */
  keepMounted?: boolean;
  /** Called once the opening or closing motion has ended. */
  afterOpenChange?: (open: boolean) => void;
  /** Accessible name when there is no `title`. */
  "aria-label"?: string;
  className?: string;
  /** Extra classes for inner parts (`className` styles the floating panel). */
  classNames?: Partial<Record<PopoverSlot, string>>;
  styles?: Partial<Record<PopoverSlot, React.CSSProperties>>;
}

const radiusClass: Record<PopoverRadius, string> = {
  none: "rounded-none",
  sm: "rounded-md",
  md: "rounded-lg",
  lg: "rounded-xl",
};

const arrowSide: Record<string, string> = {
  top: "bottom-[-5px] left-1/2 -translate-x-1/2 border-b border-r",
  bottom: "top-[-5px] left-1/2 -translate-x-1/2 border-t border-l",
  left: "right-[-5px] top-1/2 -translate-y-1/2 border-t border-r",
  right: "left-[-5px] top-1/2 -translate-y-1/2 border-b border-l",
};

/**
 * A floating panel attached to a trigger, for content you can interact with
 * (unlike Tooltip). Closes with Escape, an outside click, or when focus leaves.
 */
const Popover: React.FC<PopoverProps> = ({
  children,
  content,
  title,
  open: isOpen,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom",
  offset = 8,
  trigger = "click",
  closeDelay = 150,
  radius = "md",
  showArrow = false,
  disabled: isDisabled = false,
  keepMounted = false,
  afterOpenChange,
  "aria-label": ariaLabel,
  className,
  classNames,
  styles,
}) => {
  const [open, setOpen] = useControllable(isOpen, defaultOpen, onOpenChange);
  const visible = open && !isDisabled;
  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const titleId = `${id}-title`;
  const presence = usePresence(visible);
  const { style, side } = useFloating(triggerRef, panelRef, presence.mounted, placement, offset);
  useAfterOpenChange(visible, presence.mounted, 160, afterOpenChange);
  const hover = trigger === "hover";

  const focusTrigger = () =>
    triggerRef.current
      ?.querySelector<HTMLElement>("button, a[href], input, [tabindex]")
      ?.focus({ preventScroll: true });

  useDismiss(visible, [triggerRef, panelRef], (reason) => {
    setOpen(false);
    if (reason === "escape") focusTrigger();
  });

  // click popovers take focus, so keyboard users land inside them
  useEffect(() => {
    if (!visible || hover) return;
    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>(
      "[data-autofocus], button:not([disabled]), a[href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex='-1'])",
    );
    (first ?? panel)?.focus({ preventScroll: true });
  }, [visible, hover]);

  // hover: wait a moment before closing, so the pointer can cross the gap
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const enter = () => {
    window.clearTimeout(timer.current);
    if (!open) setOpen(true);
  };
  const leave = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), closeDelay);
  };

  // close once focus has left both the trigger and the panel
  const onBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (!next) return; // clicks on nothing are handled as outside presses
    if (triggerRef.current?.contains(next) || panelRef.current?.contains(next)) return;
    setOpen(false);
  };

  const child = React.isValidElement<Record<string, unknown>>(children)
    ? React.cloneElement(children, {
        "aria-expanded": visible,
        "aria-haspopup": "dialog",
        "aria-controls": visible ? id : undefined,
      })
    : children;

  return (
    // the trigger child (a button) handles keyboard activation; its click bubbles here
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events
    <span
      ref={triggerRef}
      className={merge("inline-flex max-w-max", classNames?.trigger)}
      style={styles?.trigger}
      onClick={
        hover || isDisabled
          ? undefined
          : (e) => {
              // clicks inside the portalled panel bubble here too; ignore them
              if (panelRef.current?.contains(e.target as Node)) return;
              setOpen(!open);
            }
      }
      onMouseEnter={hover && !isDisabled ? enter : undefined}
      onMouseLeave={hover ? leave : undefined}
      onFocus={hover && !isDisabled ? enter : undefined}
      onBlur={onBlur}
    >
      {child}
      {(presence.mounted || keepMounted) && (
        <Portal>
          <div
            ref={panelRef}
            id={id}
            data-state={presence.state}
            inert={inert(presence.state === "closed")}
            role="dialog"
            aria-labelledby={title ? titleId : undefined}
            aria-label={title ? undefined : ariaLabel}
            tabIndex={-1}
            data-side={side}
            onMouseEnter={hover ? enter : undefined}
            onMouseLeave={hover ? leave : undefined}
            onBlur={onBlur}
            className={merge(
              cx(
                "sb sb-float z-[1050] max-w-[min(22rem,calc(100vw-1rem))] border border-default-200 bg-content1 text-small text-foreground shadow-lg outline-none",
                radiusClass[radius],
              ),
              className,
              classNames?.base,
            )}
            style={{
              ...style,
              ...styles?.base,
              ...(!presence.mounted && { display: "none" }),
            }}
          >
            {showArrow && (
              <span
                aria-hidden
                className={cx(
                  "absolute size-2.5 rotate-45 border-default-200 bg-content1",
                  arrowSide[side],
                )}
              />
            )}
            <div
              className={merge("relative px-4 py-3", classNames?.content)}
              style={styles?.content}
            >
              {title && (
                <div
                  id={titleId}
                  className={merge("mb-1 font-semibold", classNames?.title)}
                  style={styles?.title}
                >
                  {title}
                </div>
              )}
              {content}
            </div>
          </div>
        </Portal>
      )}
    </span>
  );
};

export default Popover;
