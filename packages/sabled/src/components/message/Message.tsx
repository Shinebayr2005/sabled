import "../../styles/base.css";
import "./styles.css";
import React, { useEffect, useState, useRef, useMemo } from "react";
import { toLegacySize } from "../../utils/props";
import { legacySize, renamed, warnOnce } from "../../utils/deprecate";

/** Inner parts of Message that `classNames` can style. */
export type MessageSlot = "base" | "icon" | "title" | "description" | "action" | "closeButton";

export interface MessageProps {
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<MessageSlot, string>>;
  id: number;
  text?: string;
  description?: string;
  type: "success" | "error" | "info" | "warning" | "loading";
  variant?: "default" | "solid" | "minimal" | "outlined" | "ghost";
  duration?: number;
  onClose: () => void;
  onDismiss?: () => void;
  closable?: boolean;
  size?: "sm" | "md" | "lg" | "small" | "medium" | "large";
  className?: string;
  style?: React.CSSProperties;
  position?: "top-right" | "top-left" | "bottom-right" | "bottom-left" | "top" | "bottom";
  showIcon?: boolean;
  /** @deprecated Use `variant="outlined"`. Removed in 1.0. */
  bordered?: boolean;
  radius?: "none" | "sm" | "md" | "lg" | "xl" | "full";
  /** @deprecated Use `radius`. Removed in 1.0. */
  rounded?: "none" | "sm" | "md" | "lg" | "xl" | "full";
  pauseOnHover?: boolean;
  /** A thin bar along the bottom that empties until the message closes. Pauses with the timer. */
  showProgress?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
  persistent?: boolean;
  maxCount?: number;
  priority?: "low" | "normal" | "high";
}

const Message: React.FC<MessageProps> = ({
  id,
  text,
  description,
  type: kind,
  variant: rawVariant = "default",
  duration = 4000,
  onClose,
  onDismiss,
  closable = true,
  size: sizeProp = "md",
  className = "",
  classNames,
  style,
  position = "top-right",
  showIcon = true,
  bordered,
  radius: rawRadius = "lg",
  rounded: legacyRounded,
  pauseOnHover = true,
  showProgress = false,
  action,
  persistent: persistentProp = false,
}) => {
  const size = toLegacySize<"small" | "medium" | "large">(legacySize("Message", sizeProp));
  const rounded = renamed("message", "rounded", "radius", legacyRounded, rawRadius);
  // "loading" looks like info, shows a spinner and stays until updated/closed.
  const type = kind === "loading" ? "info" : kind;
  const persistent = persistentProp || kind === "loading";
  if (bordered !== undefined)
    warnOnce(
      "message.bordered",
      'message: `bordered` is deprecated, use `variant="outlined"`. It will be removed in 1.0.',
    );
  const variant = bordered && rawVariant === "default" ? "outlined" : rawVariant;
  const [visible, setVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);
  const startTimeRef = useRef<number | undefined>(undefined);
  const remainingTimeRef = useRef<number>(duration);
  const messageElementRef = useRef<HTMLDivElement>(null);

  // Memoize smooth animation configurations
  const animationDirections = useMemo(() => {
    let entryDirection = "";
    let exitTransform = "";

    switch (position) {
      case "top-left":
      case "bottom-left":
        entryDirection = "-translate-x-full";
        exitTransform = "translateX(-100%) scale(0.95)";
        break;
      case "top-right":
      case "bottom-right":
        entryDirection = "translate-x-full";
        exitTransform = "translateX(100%) scale(0.95)";
        break;
      case "top":
        entryDirection = "-translate-y-full";
        exitTransform = "translateY(-100%) scale(0.95)";
        break;
      case "bottom":
        entryDirection = "translate-y-full";
        exitTransform = "translateY(100%) scale(0.95)";
        break;
      default:
        entryDirection = "translate-x-full";
        exitTransform = "translateX(100%) scale(0.95)";
    }

    return { entryDirection, exitTransform };
  }, [position]);

  // Simple smooth initialization
  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, 50);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    if (isExiting) return; // Prevent multiple close calls

    setIsExiting(true);

    // Clear any running timers immediately
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }
    // Let utility handle the animation smoothly
    onClose();
  };

  // Latest handleClose for the timer, without restarting the timer on every render
  const handleCloseRef = useRef(handleClose);
  useEffect(() => {
    handleCloseRef.current = handleClose;
  });

  // Auto-dismiss timer with pause/resume capability
  useEffect(() => {
    if (persistent || duration <= 0 || isExiting) return;

    const startTimer = () => {
      startTimeRef.current = Date.now();
      timerRef.current = window.setTimeout(() => {
        // Use the same handleClose function for consistent animation
        handleCloseRef.current();
      }, remainingTimeRef.current);
    };

    const pauseTimer = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        const elapsed = Date.now() - (startTimeRef.current || 0);
        remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
      }
    };

    if (isPaused) {
      pauseTimer();
    } else {
      startTimer();
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [duration, isPaused, persistent, isExiting]);

  const handleMouseEnter = () => {
    if (pauseOnHover && !persistent) {
      setIsPaused(true);
    }
  };

  const handleMouseLeave = () => {
    if (pauseOnHover && !persistent) {
      setIsPaused(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape" && closable) {
      handleClose();
    }
  };

  const getExitDirection = () => {
    // For exit, we want the opposite direction of entry
    switch (position) {
      case "top-left":
      case "bottom-left":
        return "-translate-x-full"; // Exit to the left
      case "top-right":
      case "bottom-right":
        return "translate-x-full"; // Exit to the right
      case "top":
        return "-translate-y-full"; // Exit upward
      case "bottom":
        return "translate-y-full"; // Exit downward
      default:
        return "translate-x-full"; // Default exit to the right
    }
  };

  const getEntryDirection = () => animationDirections.entryDirection;

  const getTypeStyle = () => {
    const shadowStyles = "shadow-lg backdrop-blur-sm";

    // Base color schemes for each type
    const colorSchemes = {
      success: {
        default: `bg-success-50/95 text-success-900 border-success-500 ${shadowStyles}`,
        solid: `bg-success text-success-foreground border-success ${shadowStyles}`,
        minimal: `bg-success-50/50 text-success-800 border-transparent`,
        outlined: `bg-content1/95 text-success-700 border-success-500 ${shadowStyles}`,
        ghost: `bg-transparent text-success-700 border-transparent hover:bg-success-50/50`,
      },
      error: {
        default: `bg-danger-50/95 text-danger-900 border-danger-500 ${shadowStyles}`,
        solid: `bg-danger text-danger-foreground border-danger ${shadowStyles}`,
        minimal: `bg-danger-50/50 text-danger-800 border-transparent`,
        outlined: `bg-content1/95 text-danger-700 border-danger-500 ${shadowStyles}`,
        ghost: `bg-transparent text-danger-700 border-transparent hover:bg-danger-50/50`,
      },
      info: {
        default: `bg-primary-50/95 text-primary-900 border-primary-500 ${shadowStyles}`,
        solid: `bg-primary text-primary-foreground border-primary ${shadowStyles}`,
        minimal: `bg-primary-50/50 text-primary-800 border-transparent`,
        outlined: `bg-content1/95 text-primary-700 border-primary-500 ${shadowStyles}`,
        ghost: `bg-transparent text-primary-700 border-transparent hover:bg-primary-50/50`,
      },
      warning: {
        default: `bg-warning-50/95 text-warning-900 border-warning-500 ${shadowStyles}`,
        solid: `bg-warning text-warning-foreground border-warning ${shadowStyles}`,
        minimal: `bg-warning-50/50 text-warning-800 border-transparent`,
        outlined: `bg-content1/95 text-warning-700 border-warning-500 ${shadowStyles}`,
        ghost: `bg-transparent text-warning-700 border-transparent hover:bg-warning-50/50`,
      },
    };

    // Determine border style based on variant and bordered prop
    const getBorderStyle = () => {
      if (variant === "minimal" || variant === "ghost") return "";
      if (variant === "outlined") return "border-2";
      return "border-l-4";
    };

    const borderStyle = getBorderStyle();
    const colorStyle = colorSchemes[type][variant] || colorSchemes[type].default;

    return `${colorStyle} ${borderStyle}`;
  };

  const getSizeStyle = () => {
    switch (size) {
      case "small":
        return `text-xs p-3 ${action ? "min-w-[min(260px,calc(100vw-2rem))]" : "min-w-[200px]"} max-w-[320px]`;
      case "large":
        return `text-base p-5 ${action ? "min-w-[min(340px,calc(100vw-2rem))]" : "min-w-[280px]"} max-w-[500px]`;
      case "medium":
      default:
        return `text-sm p-4 ${action ? "min-w-[min(300px,calc(100vw-2rem))]" : "min-w-[240px]"} max-w-[400px]`;
    }
  };

  const getRoundedStyle = () => {
    const roundedMap = {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      xl: "rounded-xl",
      full: "rounded-full",
    };
    return roundedMap[rounded];
  };

  const getTypeIcon = () => {
    if (!showIcon) return null;

    const iconMap = {
      success: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
            clipRule="evenodd"
          />
        </svg>
      ),
      error: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      ),
      info: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
            clipRule="evenodd"
          />
        </svg>
      ),
      warning: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
      ),
    };

    // Icon styling based on variant
    const getIconStyles = () => {
      const baseIconClass =
        "flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mr-3";

      switch (variant) {
        case "solid":
          // For solid variant, use white icons with colored background
          return {
            container: `${baseIconClass} ${
              type === "success"
                ? "bg-success-700"
                : type === "error"
                  ? "bg-danger-700"
                  : type === "info"
                    ? "bg-primary-700"
                    : "bg-warning-700"
            }`,
            icon: "text-current",
          };
        case "minimal":
        case "ghost":
          // For minimal and ghost variants, simpler styling
          return {
            container: `${baseIconClass} ${
              type === "success"
                ? "bg-success-100"
                : type === "error"
                  ? "bg-danger-100"
                  : type === "info"
                    ? "bg-primary-100"
                    : "bg-warning-100"
            }`,
            icon:
              type === "success"
                ? "text-success-600"
                : type === "error"
                  ? "text-danger-600"
                  : type === "info"
                    ? "text-primary-600"
                    : "text-warning-600",
          };
        case "outlined":
          // For outlined variant, subtle background with border
          return {
            container: `${baseIconClass} border-2 ${
              type === "success"
                ? "bg-success-50 border-success-200"
                : type === "error"
                  ? "bg-danger-50 border-danger-200"
                  : type === "info"
                    ? "bg-primary-50 border-primary-200"
                    : "bg-warning-50 border-warning-200"
            }`,
            icon:
              type === "success"
                ? "text-success-600"
                : type === "error"
                  ? "text-danger-600"
                  : type === "info"
                    ? "text-primary-600"
                    : "text-warning-600",
          };
        default:
          // Default variant styling
          return {
            container: `${baseIconClass} ${
              type === "success"
                ? "bg-success-100"
                : type === "error"
                  ? "bg-danger-100"
                  : type === "info"
                    ? "bg-primary-100"
                    : "bg-warning-100"
            }`,
            icon:
              type === "success"
                ? "text-success-600"
                : type === "error"
                  ? "text-danger-600"
                  : type === "info"
                    ? "text-primary-600"
                    : "text-warning-600",
          };
      }
    };

    const iconStyles = getIconStyles();

    return (
      <div className={iconStyles.container}>
        <div className={`${iconStyles.icon} ${classNames?.icon ?? ""}`}>
          {kind === "loading" ? (
            <span
              className="block h-4 w-4 animate-spin rounded-full border-2 border-x-current border-b-current border-t-transparent"
              aria-hidden="true"
            />
          ) : (
            iconMap[type]
          )}
        </div>
      </div>
    );
  };

  const getProgressBarColor = () => {
    switch (type) {
      case "success":
        return "bg-success-500";
      case "error":
        return "bg-danger-500";
      case "info":
        return "bg-primary-500";
      case "warning":
        return "bg-warning-500";
      default:
        return "bg-default-500";
    }
  };

  return (
    <div
      ref={messageElementRef}
      data-message-element
      data-message-id={id}
      className={`sb 
        ${className}
        ${classNames?.base ?? ""}
        transform transition-all duration-300 ease-out
        ${
          visible
            ? "opacity-100 translate-x-0 translate-y-0 scale-100"
            : `opacity-0 ${isExiting ? getExitDirection() : getEntryDirection()} scale-95`
        }
        ${getTypeStyle()}
        ${getSizeStyle()}
        ${getRoundedStyle()}
        relative overflow-hidden
        will-change-transform
      `}
      style={{
        ...style,
        // Let the utility handle all animations
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onKeyDown={handleKeyDown}
      tabIndex={closable ? 0 : -1}
      role={kind === "error" ? "alert" : "status"}
      aria-live={kind === "error" ? "assertive" : "polite"}
      aria-atomic="true"
      aria-labelledby={text ? `message-title-${id}` : undefined}
      aria-describedby={description ? `message-desc-${id}` : undefined}
    >
      {/* Progress bar */}
      {showProgress && !persistent && duration > 0 && (
        // A CSS animation, paused together with the timer: smooth, and no
        // re-render per frame.
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-current/10">
          <div
            className={`sb-message-progress h-full origin-left ${variant === "solid" ? "bg-current/60" : getProgressBarColor()}`}
            style={{
              animationDuration: `${duration}ms`,
              animationPlayState: isPaused || isExiting ? "paused" : "running",
            }}
          />
        </div>
      )}

      {/* one line: icon, text, action and close share a centre line */}
      <div className={`flex justify-between ${description ? "items-start" : "items-center"}`}>
        <div className={`flex flex-1 min-w-0 ${description ? "items-start" : "items-center"}`}>
          {getTypeIcon()}
          <div className="flex flex-col flex-1 min-w-0">
            {text && (
              <div
                id={`message-title-${id}`}
                className={`font-semibold leading-tight text-current ${classNames?.title ?? ""}`}
              >
                {text}
              </div>
            )}
            {description && (
              <div
                id={`message-desc-${id}`}
                className={`text-sm opacity-90 mt-1 leading-relaxed ${classNames?.description ?? ""}`}
              >
                {description}
              </div>
            )}
          </div>
          {action && (
            // pushed to the end; a message with an action gets room so it doesn't hug the text
            <div className="ms-auto flex shrink-0 self-center ps-4">
              <button
                type="button"
                onClick={action.onClick}
                className={`sb-press sb inline-flex h-7 items-center rounded-md px-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${
                  variant === "solid"
                    ? "bg-current/20 hover:bg-current/30"
                    : "bg-current/10 hover:bg-current/15"
                } ${classNames?.action ?? ""}`}
              >
                {action.label}
              </button>
            </div>
          )}
        </div>

        {closable && (
          <button
            type="button"
            className={`sb-press sb-press-sm sb ml-4 transition-opacity flex-shrink-0 w-6 h-6 flex items-center justify-center rounded focus:outline-none focus:ring-2 focus:ring-current focus:ring-opacity-50 ${
              variant === "solid"
                ? "text-current opacity-80 hover:opacity-100 hover:bg-content1/20"
                : "text-current opacity-60 hover:opacity-100 hover:bg-overlay/10"
            } ${classNames?.closeButton ?? ""}`}
            onClick={(e) => {
              e.stopPropagation();
              // onDismiss: the user closed it; onClose fires for every close.
              if (!isExiting) onDismiss?.();
              handleClose();
            }}
            aria-label="Close message"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default Message;
