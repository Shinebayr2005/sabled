import "../../styles/base.css";
import "./styles.css";
import React, { useState, useRef, useEffect, useId } from "react";
import Portal from "../../utils/Portal";
import { useAnchorRect } from "../../hooks/useAnchorRect";

type TooltipPlacement = "top" | "bottom" | "left" | "right";
type TooltipAnimation = "scale" | "fade" | "slide" | "bounce";
type TooltipColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger" | "info";
type TooltipVariant = "solid" | "bordered" | "light" | "flat" | "shadow";
type TooltipSize = "sm" | "md" | "lg";

/** Inner parts of Tooltip that `classNames` can style. */
export type TooltipSlot = "base" | "content" | "arrow";

interface TooltipProps {
  /** Extra classes for inner parts (`className` styles the positioned layer). */
  classNames?: Partial<Record<TooltipSlot, string>>;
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
  isDisabled?: boolean;
  maxWidth?: string;
  animationDuration?: number;
  exitDuration?: number;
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
  isDisabled = false,
  maxWidth = "210px",
  animationDuration,
  exitDuration,
}) => {
  const [visible, setVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationPhase, setAnimationPhase] = useState<"enter" | "exit" | "idle">("idle");
  const [actualPlacement] = useState<TooltipPlacement>(placement);
  const showTimeoutRef = useRef<number | null>(null);
  const hideTimeoutRef = useRef<number | null>(null);
  const animationTimeoutRef = useRef<number | null>(null);
  const closeDelayTimeoutRef = useRef<number | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();

  const getAnimationDuration = (phase: "enter" | "exit") => {
    if (phase === "exit") {
      return exitDuration || 200;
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
        bordered: "bg-content1 text-default-800 border-default-300 border-2",
        light: "bg-default-100 text-default-800 border-default-200",
        flat: "bg-default-100 text-default-800 border border-default-200",
        shadow: "bg-content1 text-default-800 border-default-200 shadow-lg",
      },
      primary: {
        solid: "bg-primary text-primary-foreground border-primary",
        bordered: "bg-content1 text-primary border-primary border-2",
        light: "bg-primary/10 text-primary border-primary/20",
        flat: "bg-primary/10 text-primary border border-primary/20",
        shadow: "bg-content1 text-primary border-primary/20 shadow-lg shadow-primary/25",
      },
      secondary: {
        solid: "bg-secondary text-secondary-foreground border-secondary",
        bordered: "bg-content1 text-secondary border-secondary border-2",
        light: "bg-secondary/10 text-secondary border-secondary/20",
        flat: "bg-secondary/10 text-secondary border border-secondary/20",
        shadow: "bg-content1 text-secondary border-secondary/20 shadow-lg",
      },
      success: {
        solid: "bg-success text-success-foreground border-success",
        bordered: "bg-content1 text-success-600 border-success-600 border-2",
        light: "bg-success-100 text-success-600 border-success-200",
        flat: "bg-success-100 text-success-600 border border-success-200",
        shadow: "bg-content1 text-success-600 border-success-200 shadow-lg shadow-success-500/25",
      },
      warning: {
        solid: "bg-warning text-warning-foreground border-warning",
        bordered: "bg-content1 text-warning-600 border-warning-600 border-2",
        light: "bg-warning-100 text-warning-600 border-warning-200",
        flat: "bg-warning-100 text-warning-600 border border-warning-200",
        shadow: "bg-content1 text-warning-600 border-warning-200 shadow-lg shadow-warning-500/25",
      },
      danger: {
        solid: "bg-danger text-danger-foreground border-danger",
        bordered: "bg-content1 text-danger-600 border-danger-600 border-2",
        light: "bg-danger-100 text-danger-600 border-danger-200",
        flat: "bg-danger-100 text-danger-600 border border-danger-200",
        shadow: "bg-content1 text-danger-600 border-danger-200 shadow-lg shadow-danger-500/25",
      },
      info: {
        solid: "bg-info text-info-foreground border-info",
        bordered: "bg-content1 text-info-600 border-info-600 border-2",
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
    const wide = bodyClasses.includes("border-2");
    const edgeMap = {
      top: wide ? "border-r-2 border-b-2" : "border-r border-b",
      bottom: wide ? "border-t-2 border-l-2" : "border-t border-l",
      left: wide ? "border-t-2 border-r-2" : "border-t border-r",
      right: wide ? "border-b-2 border-l-2" : "border-b border-l",
    };

    return (
      <div
        className={`absolute z-20 rotate-45 ${sizeMap[size]} ${bg} ${borderColor} ${edgeMap[actualPlacement]} ${placementMap[actualPlacement]} ${classNames?.arrow ?? ""}`}
        style={{ clipPath: clipMap[actualPlacement] }}
        aria-hidden="true"
      />
    );
  };

  const show = () => {
    if (isDisabled) return;

    // Clear any existing timeouts
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }

    // Pointer came back before closeDelay ran out: just stay open
    if (closeDelayTimeoutRef.current) {
      clearTimeout(closeDelayTimeoutRef.current);
      closeDelayTimeoutRef.current = null;
      if (visible) return;
    }

    if (showTimeoutRef.current) return; // Already showing

    showTimeoutRef.current = window.setTimeout(() => {
      setVisible(true);
      setIsAnimating(true);
      setAnimationPhase("enter");

      // Remove animation class after animation completes
      animationTimeoutRef.current = window.setTimeout(() => {
        setIsAnimating(false);
        setAnimationPhase("idle");
      }, getAnimationDuration("enter"));
    }, delay);
  };

  const hide = () => {
    if (showTimeoutRef.current) {
      clearTimeout(showTimeoutRef.current);
      showTimeoutRef.current = null;
    }

    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
      animationTimeoutRef.current = null;
    }

    if (!visible || closeDelayTimeoutRef.current) return;

    const startExit = () => {
      closeDelayTimeoutRef.current = null;
      setIsAnimating(true);
      setAnimationPhase("exit");

      hideTimeoutRef.current = window.setTimeout(() => {
        setVisible(false);
        setIsAnimating(false);
        setAnimationPhase("idle");
      }, getAnimationDuration("exit"));
    };

    if (closeDelay > 0) {
      closeDelayTimeoutRef.current = window.setTimeout(startExit, closeDelay);
    } else {
      startExit();
    }
  };

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current);
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
      if (animationTimeoutRef.current) clearTimeout(animationTimeoutRef.current);
      if (closeDelayTimeoutRef.current) clearTimeout(closeDelayTimeoutRef.current);
    };
  }, []);

  // The tooltip is portalled to <body> (so overflow-hidden ancestors can't
  // clip it) and placed against the trigger's viewport rect. `translate` is
  // used instead of `transform` so it doesn't fight the scale animations.
  const anchorRect = useAnchorRect(triggerRef, visible);
  const GAP = 8;
  const getPositionStyle = (): React.CSSProperties => {
    if (!anchorRect) return { position: "fixed", visibility: "hidden" };
    const { top, bottom, left, right, width, height } = anchorRect;
    switch (actualPlacement) {
      case "bottom":
        return {
          position: "fixed",
          top: bottom + GAP,
          left: left + width / 2,
          translate: "-50% 0",
        };
      case "left":
        return {
          position: "fixed",
          top: top + height / 2,
          left: left - GAP,
          translate: "-100% -50%",
        };
      case "right":
        return { position: "fixed", top: top + height / 2, left: right + GAP, translate: "0 -50%" };
      case "top":
      default:
        return {
          position: "fixed",
          top: top - GAP,
          left: left + width / 2,
          translate: "-50% -100%",
        };
    }
  };

  const getAnimationClasses = () => {
    if (!isAnimating) return "";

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

    const phase = animationPhase === "enter" ? "enter" : "exit";
    return `${baseAnimation}-${phase}`;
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
  const describedBy = visible ? tooltipId : undefined;
  const childIsElement = React.isValidElement<{ "aria-describedby"?: string }>(children);
  const describedChild = childIsElement
    ? React.cloneElement(children, {
        "aria-describedby":
          [children.props["aria-describedby"], describedBy].filter(Boolean).join(" ") || undefined,
      })
    : children;

  return (
    <span
      aria-describedby={childIsElement ? undefined : describedBy}
      className="relative inline-block max-w-max"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      ref={triggerRef}
    >
      <span className="inline-block">{describedChild}</span>

      {visible && (
        <Portal>
          <div
            id={tooltipId}
            role="tooltip"
            className={`
            sb z-[1060] pointer-events-none
            min-w-max
            ${getAnimationClasses()}
            ${getTransformOrigin()}
            ${className}
            ${classNames?.base ?? ""}
          `}
            style={{
              ...getPositionStyle(),
              maxWidth: maxWidth,
              animationDuration: `${getAnimationDuration(
                animationPhase === "idle" ? "enter" : animationPhase,
              )}ms`,
            }}
            ref={tooltipRef}
          >
            <div className="relative z-10">
              {renderArrow()}
              <div
                className={`
                rounded-lg backdrop-blur-sm border break-words relative z-10
                ${getColorClasses()}
                ${getSizeClasses()}
                ${classNames?.content ?? ""}
              `}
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
};

// Set display name for debugging
Tooltip.displayName = "Tooltip";

export default Tooltip;
