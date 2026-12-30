import { merge } from "../../utils/cx";
import "../../styles/base.css";
import "./styles.css";
import React, { useState, useRef, useEffect, useId } from "react";
import Portal from "../../utils/Portal";
import { useFloating } from "../../hooks/useFloating";
import { usePresence } from "../../hooks/usePresence";

type TooltipPlacement = "top" | "bottom" | "left" | "right";
type TooltipAnimation = "scale" | "fade" | "slide" | "bounce";
type TooltipColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger" | "info";
type TooltipVariant = "solid" | "outlined" | "light" | "flat" | "shadow";
type TooltipSize = "sm" | "md" | "lg";
type TooltipTrigger = "hover" | "focus" | "click";

/** Inner parts of Tooltip that `classNames` can style. */
export type TooltipSlot = "base" | "content" | "arrow";

interface TooltipProps {
  /** Extra classes for inner parts (`className` styles the positioned layer). */
  classNames?: Partial<Record<TooltipSlot, string>>;
  styles?: Partial<Record<TooltipSlot, React.CSSProperties>>;
  content: React.ReactNode;
  children: React.ReactNode;
  placement?: TooltipPlacement;
  showArrow?: boolean;
  delay?: number;
  closeDelay?: number;
  animation?: TooltipAnimation;
  color?: TooltipColor;
  variant?: TooltipVariant;
  size?: TooltipSize;
  className?: string;
  disabled?: boolean;
  maxWidth?: string;
  animationDuration?: number;
  exitDuration?: number;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the tooltip wants to open or close (hover, focus, click, Escape). */
  onOpenChange?: (open: boolean) => void;
  /** What opens it: "hover" (hover + keyboard focus), "focus" only, or "click" (toggle). */
  trigger?: TooltipTrigger;
  /** Distance in px between the trigger and the tooltip. */
  offset?: number;
  /** Keep the content in the page while closed, e.g. for an image that should not load again. */
  keepMounted?: boolean;
}

const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  placement = "top",
  showArrow = true,
  delay = 500,
  closeDelay = 100,
  animation = "scale",
  color = "default",
  variant = "solid",
  size = "md",
  className = "",
  classNames,
  styles,
  disabled: isDisabled = false,
  maxWidth = "210px",
  animationDuration,
  exitDuration,
  open: isOpen,
  defaultOpen = false,
  onOpenChange,
  trigger = "hover",
  offset = 8,
  keepMounted = false,
}) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open = !isDisabled && (isOpen ?? internalOpen);
  const setOpen = (next: boolean) => {
    if (isOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };
  const showTimeoutRef = useRef<number | null>(null);
  const closeDelayTimeoutRef = useRef<number | null>(null);
  const cancelPendingKeyRef = useRef<(() => void) | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  // Stays mounted while the exit animation plays; positioned (and flipped
  // when there's no room) straight from the scroll listener.
  const presence = usePresence(open, exitDuration ?? 150);
  const visible = presence.mounted;
  const { style: floatStyle, side } = useFloating(
    triggerRef,
    tooltipRef,
    visible,
    placement,
    offset,
  );
  const actualPlacement = side as TooltipPlacement;

  const getAnimationDuration = (phase: "enter" | "exit") => {
    if (phase === "exit") {
      return exitDuration || 150;
    }

    if (animationDuration) {
      return animationDuration;
    }

    // Enter animation durations vary by type
    switch (animation) {
      case "fade":
        return 150;
      case "scale":
      case "slide":
        return 200;
      case "bounce":
        return 300;
      default:
        return 200;
    }
  };

  const getColorClasses = () => {
    const colorMap = {
      default: {
        solid: "bg-default-800 text-default-50 border-default-700",
        outlined: "bg-content1 text-default-800 border-default-300",
        light: "bg-default-100 text-default-800 border-default-200",
        flat: "bg-default-100 text-default-800 border border-default-200",
        shadow: "bg-content1 text-default-800 border-default-200 shadow-lg",
      },
      primary: {
        solid: "bg-primary text-primary-foreground border-primary",
        outlined: "bg-content1 text-primary-600 border-primary",
        light: "bg-primary/10 text-primary-600 border-primary/20",
        flat: "bg-primary/10 text-primary-600 border border-primary/20",
        shadow: "bg-content1 text-primary-600 border-primary/20 shadow-lg shadow-primary/25",
      },
      secondary: {
        solid: "bg-secondary text-secondary-foreground border-secondary",
        outlined: "bg-content1 text-secondary-600 border-secondary",
        light: "bg-secondary/10 text-secondary-600 border-secondary/20",
        flat: "bg-secondary/10 text-secondary-600 border border-secondary/20",
        shadow: "bg-content1 text-secondary-600 border-secondary/20 shadow-lg",
      },
      success: {
        solid: "bg-success text-success-foreground border-success",
        outlined: "bg-content1 text-success-600 border-success-600",
        light: "bg-success-100 text-success-600 border-success-200",
        flat: "bg-success-100 text-success-600 border border-success-200",
        shadow: "bg-content1 text-success-600 border-success-200 shadow-lg shadow-success-500/25",
      },
      warning: {
        solid: "bg-warning text-warning-foreground border-warning",
        outlined: "bg-content1 text-warning-600 border-warning-600",
        light: "bg-warning-100 text-warning-600 border-warning-200",
        flat: "bg-warning-100 text-warning-600 border border-warning-200",
        shadow: "bg-content1 text-warning-600 border-warning-200 shadow-lg shadow-warning-500/25",
      },
      danger: {
        solid: "bg-danger text-danger-foreground border-danger",
        outlined: "bg-content1 text-danger-600 border-danger-600",
        light: "bg-danger-100 text-danger-600 border-danger-200",
        flat: "bg-danger-100 text-danger-600 border border-danger-200",
        shadow: "bg-content1 text-danger-600 border-danger-200 shadow-lg shadow-danger-500/25",
      },
      info: {
        solid: "bg-info text-info-foreground border-info",
        outlined: "bg-content1 text-info-600 border-info-600",
        light: "bg-info-100 text-info-600 border-info-200",
        flat: "bg-info-100 text-info-600 border border-info-200",
        shadow: "bg-content1 text-info-600 border-info-200 shadow-lg shadow-info-500/25",
      },
    };

    return colorMap[color][variant];
  };

  const getSizeClasses = () => {
    switch (size) {
      case "sm":
        return "text-xs px-2 py-1";
      case "lg":
        return "text-base px-4 py-3";
      case "md":
      default:
        return "text-sm px-3 py-2";
    }
  };

  const renderArrow = () => {
    if (!showArrow) return null;

    const sizeMap = {
      sm: "w-2 h-2",
      md: "w-2.5 h-2.5",
      lg: "w-3 h-3",
    };

    // Centre the square on the edge of the tooltip that faces the trigger.
    const placementMap = {
      top: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2",
      bottom: "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2",
      left: "right-0 top-1/2 -translate-y-1/2 translate-x-1/2",
      right: "left-0 top-1/2 -translate-y-1/2 -translate-x-1/2",
    };

    // The arrow is a square rotated 45deg. Only the half that sticks out of
    // the tooltip is drawn (clip-path), so translucent backgrounds are not
    // painted twice, and only that half's two outer edges get a border.
    const clipMap = {
      top: "polygon(100% 0, 100% 100%, 0 100%)",
      bottom: "polygon(0 0, 100% 0, 0 100%)",
      left: "polygon(0 0, 100% 0, 100% 100%)",
      right: "polygon(0 0, 100% 100%, 0 100%)",
    };

    // Reuse the body's background and border colour so the arrow always
    // matches the current color/variant.
    const bodyClasses = getColorClasses().split(/\s+/);
    const bg = bodyClasses.filter((c) => c.startsWith("bg-")).join(" ");
    const borderColor = bodyClasses
      .filter((c) => /^border-(?!\d|[trblxy]-)/.test(c) && c !== "border")
      .join(" ");
    const wide = variant === "outlined";
    const edgeMap = {
      top: wide ? "border-r-2 border-b-2" : "border-r border-b",
      bottom: wide ? "border-t-2 border-l-2" : "border-t border-l",
      left: wide ? "border-t-2 border-r-2" : "border-t border-r",
      right: wide ? "border-b-2 border-l-2" : "border-b border-l",
    };

    return (
      <div
        className={merge(
          `absolute z-20 rotate-45 ${sizeMap[size]} ${bg} ${borderColor} ${edgeMap[actualPlacement]} ${placementMap[actualPlacement]}`,
          classNames?.arrow,
        )}
        style={{ clipPath: clipMap[actualPlacement], ...styles?.arrow }}
        aria-hidden="true"
      />
    );
  };

  // Delayed open/close for hover and focus. They only change `open`; the
  // effect below runs the enter/exit animations, so controlled and
  // uncontrolled tooltips animate the same way.
  const show = () => {
    if (isDisabled) return;
    // Pointer came back before closeDelay ran out: just stay open
    if (closeDelayTimeoutRef.current) {
      clearTimeout(closeDelayTimeoutRef.current);
      closeDelayTimeoutRef.current = null;
    }
    if (open || showTimeoutRef.current) return;
    // Escape during the delay cancels the pending open too (WCAG 1.4.13),
    // otherwise the tooltip would appear after the user dismissed it
    const onPendingKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancelShow();
    };
    document.addEventListener("keydown", onPendingKey);
    cancelPendingKeyRef.current = () => document.removeEventListener("keydown", onPendingKey);
    showTimeoutRef.current = window.setTimeout(() => {
      cancelShow();
      setOpen(true);
    }, delay);
  };

  // The keyboard gets it at once: screen readers read a control as it takes
  // focus, and VoiceOver doesn't come back for a description that arrives later.
  const showOnFocus = (e: React.FocusEvent) => {
    if (!e.target.matches(":focus-visible")) return show();
    if (isDisabled || open || closeDelayTimeoutRef.current) return show();
    cancelShow();
    setOpen(true);
  };

  const cancelShow = () => {
    if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current);
    showTimeoutRef.current = null;
    cancelPendingKeyRef.current?.();
    cancelPendingKeyRef.current = null;
  };

  const hide = () => {
    cancelShow();
    if (!open || closeDelayTimeoutRef.current) return;
    if (closeDelay > 0) {
      closeDelayTimeoutRef.current = window.setTimeout(() => {
        closeDelayTimeoutRef.current = null;
        setOpen(false);
      }, closeDelay);
    } else {
      setOpen(false);
    }
  };

  // Escape always dismisses (WCAG 1.4.13); click-triggered tooltips also
  // close on a press outside the trigger.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (!triggerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    if (trigger === "click") document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, trigger]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current);
      if (closeDelayTimeoutRef.current) clearTimeout(closeDelayTimeoutRef.current);
      cancelPendingKeyRef.current?.();
    };
  }, []);

  const getAnimationClasses = () => {
    const baseAnimation = (() => {
      switch (animation) {
        case "scale":
          return "tooltip-scale";
        case "fade":
          return "tooltip-fade";
        case "slide":
          return actualPlacement === "top"
            ? "tooltip-slide-up"
            : actualPlacement === "bottom"
              ? "tooltip-slide-down"
              : actualPlacement === "left"
                ? "tooltip-slide-left"
                : "tooltip-slide-right";
        case "bounce":
          return "tooltip-bounce";
        default:
          return "tooltip-scale";
      }
    })();

    return `${baseAnimation}-${presence.state === "open" ? "enter" : "exit"}`;
  };

  const getTransformOrigin = () => {
    switch (actualPlacement) {
      case "top":
        return "tooltip-origin-top";
      case "bottom":
        return "tooltip-origin-bottom";
      case "left":
        return "tooltip-origin-left";
      case "right":
        return "tooltip-origin-right";
      default:
        return "tooltip-origin-top";
    }
  };

  // Link the tooltip to the element that actually gets focus (the child), not
  // to our wrapper span, so screen readers announce it. Plain text children
  // fall back to the wrapper.
  const describedBy = open ? tooltipId : undefined;
  const childIsElement = React.isValidElement<{ "aria-describedby"?: string }>(children);
  const describedChild = childIsElement
    ? React.cloneElement(children, {
        "aria-describedby":
          [children.props["aria-describedby"], describedBy].filter(Boolean).join(" ") || undefined,
      })
    : children;

  return (
    // Keyboard users reach the click trigger through the focusable child:
    // Enter/Space on a button fires a click that bubbles up here.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events
    <span
      aria-describedby={childIsElement ? undefined : describedBy}
      className="relative inline-block max-w-max"
      onMouseEnter={trigger === "hover" ? () => show() : undefined}
      onMouseLeave={trigger === "hover" ? hide : undefined}
      onFocus={trigger !== "click" ? showOnFocus : undefined}
      onBlur={trigger !== "click" ? hide : undefined}
      onClick={trigger === "click" && !isDisabled ? () => setOpen(!open) : undefined}
      ref={triggerRef}
    >
      <span className="inline-block">{describedChild}</span>

      {(visible || keepMounted) && (
        <Portal>
          <div
            id={tooltipId}
            role="tooltip"
            className={merge(
              `sb z-[1060] pointer-events-none
            min-w-max
            ${getAnimationClasses()}
            ${getTransformOrigin()}`,
              className,
              classNames?.base,
            )}
            data-state={presence.state}
            data-side={side}
            style={{
              ...floatStyle,
              maxWidth: maxWidth,
              animationDuration: `${getAnimationDuration(
                presence.state === "open" ? "enter" : "exit",
              )}ms`,
              ...styles?.base,
              ...(!visible && { display: "none" }),
            }}
            ref={tooltipRef}
          >
            <div className="relative z-10">
              {renderArrow()}
              <div
                className={merge(
                  `rounded-lg backdrop-blur-sm ${variant === "outlined" ? "border-2" : "border"} break-words relative z-10
                ${getColorClasses()}
                ${getSizeClasses()}`,
                  classNames?.content,
                )}
                style={styles?.content}
              >
                {content}
              </div>
            </div>
          </div>
        </Portal>
      )}
    </span>
  );
};

// Export types
export type {
  TooltipProps,
  TooltipPlacement,
  TooltipAnimation,
  TooltipColor,
  TooltipVariant,
  TooltipSize,
  TooltipTrigger,
};

// Set display name for debugging
Tooltip.displayName = "Tooltip";

export default Tooltip;
