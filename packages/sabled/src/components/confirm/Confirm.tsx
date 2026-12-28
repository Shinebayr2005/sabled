import { merge } from "../../utils/cx";
import "../../styles/base.css";
import "./styles.css";
import React, { useState, useEffect, useId, useRef } from "react";
import Button, { ButtonColor, ButtonVariant } from "../button/Button";
import { topTrap, useFocusTrap } from "../../hooks/useFocusTrap";
import { t, useWords } from "../../utils/locale";

/** Inner parts of the confirm dialog that `classNames` can style. */
export type ConfirmSlot =
  "backdrop" | "base" | "icon" | "title" | "content" | "actions" | "closeButton";

export interface ConfirmProps {
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<ConfirmSlot, string>>;
  styles?: Partial<Record<ConfirmSlot, React.CSSProperties>>;
  title?: React.ReactNode;
  content?: React.ReactNode;
  /**
   * Called when the user confirms. Return a promise to keep the dialog open
   * with a loading confirm button until it settles; if it rejects, the
   * dialog stays open so the user can retry or cancel.
   */
  onConfirm?: () => unknown;
  onCancel?: () => void;
  /** Called after the closing animation, with whether the user confirmed. */
  afterClose?: (confirmed: boolean) => void;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: ButtonColor;
  confirmVariant?: ButtonVariant;
  cancelColor?: ButtonColor;
  cancelVariant?: ButtonVariant;
  width?: string | number;
  className?: string;
  overlayClassName?: string;
  showIcon?: boolean;
  icon?: React.ReactNode;
  type?: "default" | "danger" | "warning" | "info";
  closable?: boolean;
  /** Close (cancel) when the backdrop is clicked. Defaults to `closable`. */
  maskClosable?: boolean;
  /** Show the cancel button. Set false for an acknowledge-only dialog. */
  showCancel?: boolean;
}

const Confirm: React.FC<ConfirmProps> = ({
  title,
  content,
  onConfirm,
  onCancel,
  confirmText = t("Confirm"),
  cancelText = t("Cancel"),
  confirmColor = "primary",
  confirmVariant = "solid",
  cancelColor = "default",
  cancelVariant = "flat",
  width = 400,
  className = "",
  overlayClassName = "",
  classNames,
  styles,
  showIcon = true,
  icon,
  type = "default",
  closable = true,
  maskClosable = closable,
  showCancel = true,
  afterClose,
}) => {
  useWords();
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const contentId = useId();
  // Trap from mount (not after the fade-in frame) so Escape and Tab work at once.
  const [closed, setClosed] = useState(false);
  useFocusTrap(dialogRef, !closed);

  useEffect(() => {
    // Fade in on the next frame, after the initial (hidden) pose has painted
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const pending = useRef(false);
  const closingRef = useRef(false);
  const close = (confirmed: boolean) => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosed(true);
    setVisible(false); // fade out, then report
    setTimeout(() => afterClose?.(confirmed), 300);
  };

  const cancel = () => {
    if (pending.current || closingRef.current) return;
    onCancel?.();
    close(false);
  };

  const confirm = async () => {
    if (pending.current || closingRef.current) return;
    // Block re-entry even before React commits the disabled button.
    pending.current = true;
    try {
      const result = onConfirm?.();
      if (result && typeof (result as Promise<unknown>).then === "function") {
        setLoading(true);
        try {
          await result;
        } catch {
          // Keep the dialog open for retry.
          return;
        } finally {
          setLoading(false);
        }
      }
      close(true);
    } finally {
      pending.current = false;
    }
  };

  // Handle escape key press
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        closable &&
        !event.defaultPrevented &&
        !event.isComposing &&
        topTrap(dialogRef.current)
      ) {
        event.preventDefault();
        cancel();
      }
    };

    document.addEventListener("keydown", handleEscapeKey);
    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
    };
  });

  const getTypeIcon = () => {
    if (!showIcon) return null;

    // Use custom icon if provided
    if (icon) {
      return icon;
    }

    // Default icons for each type
    const iconMap = {
      default: (
        <svg className="w-6 h-6 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zm-2 5a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
            clipRule="evenodd"
          />
        </svg>
      ),
      danger: (
        <svg className="w-6 h-6 text-danger-500" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
      ),
      warning: (
        <svg className="w-6 h-6 text-warning-500" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
      ),
      info: (
        <svg className="w-6 h-6 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
            clipRule="evenodd"
          />
        </svg>
      ),
    };

    return iconMap[type];
  };

  const getTypeColors = () => {
    const colorMap = {
      default: { confirmColor: "primary" as ButtonColor },
      danger: { confirmColor: "danger" as ButtonColor },
      warning: { confirmColor: "warning" as ButtonColor },
      info: { confirmColor: "primary" as ButtonColor },
    };

    return colorMap[type];
  };

  const typeColors = getTypeColors();
  const finalConfirmColor = confirmColor === "primary" ? typeColors.confirmColor : confirmColor;

  const widthStyle = typeof width === "number" ? `${width}px` : width;

  return (
    <div
      className={merge(
        `sb fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-overlay/50 z-50 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`,
        overlayClassName,
        classNames?.backdrop,
      )}
      style={{ overscrollBehavior: "none", overflow: "hidden", ...styles?.backdrop }}
    >
      {/* Backdrop: click outside to cancel (keyboard users have Escape); it also
          swallows scroll gestures so the page behind doesn't move. */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ touchAction: "none" }}
        onClick={maskClosable ? cancel : undefined}
        onWheel={(e) => e.preventDefault()}
        onTouchMove={(e) => e.preventDefault()}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={content ? contentId : undefined}
        className={merge(
          `relative bg-content1 border border-default-200 p-6 rounded-lg transform transition-transform duration-300 max-h-[90vh] overflow-y-auto ${visible ? "scale-100" : "scale-90"}`,
          className,
          classNames?.base,
        )}
        style={{ width: widthStyle, ...styles?.base }}
      >
        {closable && (
          <button
            type="button"
            aria-label={t("Close")}
            onClick={() => cancel()}
            className={merge(
              "sb absolute top-4 end-4 text-default-400 hover:text-default-600 text-xl leading-none",
              classNames?.closeButton,
            )}
            style={{
              position: "absolute",
              top: "16px",
              right: "16px",
              ...styles?.closeButton,
            }}
          >
            ×
          </button>
        )}

        <div className="flex items-start gap-4">
          {showIcon && (
            <div className={merge("flex-shrink-0 mt-1", classNames?.icon)} style={styles?.icon}>
              {getTypeIcon()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            {title && (
              <h3
                id={titleId}
                className={merge(
                  "sb text-lg font-bold mb-2 text-default-900 pe-8",
                  classNames?.title,
                )}
                style={styles?.title}
              >
                {title}
              </h3>
            )}
            {content && (
              <div
                id={contentId}
                className={merge("sb text-default-700 mb-6 leading-relaxed", classNames?.content)}
                style={styles?.content}
              >
                {content}
              </div>
            )}
          </div>
        </div>

        <div
          className={merge("flex justify-end space-x-3 mt-6", classNames?.actions)}
          style={styles?.actions}
        >
          {showCancel && (
            <Button
              data-autofocus={type === "danger" ? true : undefined}
              onClick={() => cancel()}
              color={cancelColor}
              variant={cancelVariant}
              disabled={loading}
            >
              {cancelText}
            </Button>
          )}
          <Button
            data-autofocus={type !== "danger" || !showCancel ? true : undefined}
            onClick={() => confirm()}
            variant={confirmVariant}
            color={finalConfirmColor}
            loading={loading}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Confirm;
