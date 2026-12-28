import { merge } from "../../utils/cx";
import "../../styles/base.css";
import "./styles.css";
import React, {
  forwardRef,
  useImperativeHandle,
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  useState,
} from "react";
import { toLegacySize } from "../../utils/props";
import { useAfterOpenChange } from "../../hooks/useAfterOpenChange";
import { useDialog } from "../../hooks/useDialog";
import { useLatest } from "../../hooks/useLatest";
import { t, useWords } from "../../utils/locale";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Inner parts of Modal that `classNames` can style. */
export type ModalSlot =
  "backdrop" | "base" | "header" | "title" | "closeButton" | "body" | "footer";

export interface ModalProps {
  /** Extra classes for the dialog panel. */
  className?: string;
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<ModalSlot, string>>;
  styles?: Partial<Record<ModalSlot, React.CSSProperties>>;
  open?: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
  /** Where the dialog sits: centred (default) or near the top of the screen. */
  placement?: "center" | "top";
  /** Long content: "inside" scrolls the body (default), "outside" scrolls the whole page overlay. */
  scrollBehavior?: "inside" | "outside";
  /** Backdrop look: "blur" (default), "opaque" (dim, no blur) or "transparent". */
  backdrop?: "blur" | "opaque" | "transparent";
  /** Keep the content in the page while closed, so what was typed or scrolled stays. */
  keepMounted?: boolean;
  /** Called once the opening or closing motion has ended. */
  afterOpenChange?: (open: boolean) => void;
  /** Icon of the close button. */
  closeIcon?: React.ReactNode;
  /** Accessible name when there is no `title`. */
  "aria-label"?: string;
}

const Modal = forwardRef<HTMLDivElement, ModalProps>(function Modal(
  {
    open: isOpen = false,
    onClose,
    title,
    children,
    footer,
    size: sizeProp = "md",
    closeOnOverlayClick = true,
    closeOnEscape = true,
    showCloseButton = true,
    placement = "center",
    scrollBehavior = "inside",
    backdrop = "blur",
    keepMounted = false,
    afterOpenChange,
    closeIcon,
    "aria-label": ariaLabel,
    className = "",
    classNames,
    styles,
  },
  ref,
) {
  useWords();
  const size = toLegacySize<"small" | "medium" | "large" | "xlarge">(sizeProp);
  const modalRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => modalRef.current as HTMLDivElement);
  const titleId = useId();
  const [requested, setRequested] = useState(false);
  if (!isOpen && requested) setRequested(false);
  const active = isOpen && !requested;
  const requestClose = () => setRequested(true);
  const { mounted, shown } = useDialog(modalRef, active, 200, closeOnEscape, requestClose);
  const isAnimating = !shown;
  const latest = useLatest(onClose);
  // Commit the parent close before focus returns and a new activation can race it.
  useIsomorphicLayoutEffect(() => {
    if (requested && isOpen && !mounted) latest.current();
  }, [requested, isOpen, mounted, latest]);
  useAfterOpenChange(active, mounted, 300, afterOpenChange);
  const sizeClasses = {
    small: "max-w-md",
    medium: "max-w-lg",
    large: "max-w-2xl",
    xlarge: "max-w-4xl",
  };

  if (!mounted && !keepMounted) return null;
  const outside = scrollBehavior === "outside";
  const backdropClasses = {
    blur: "bg-overlay/60 backdrop-blur-md",
    opaque: "bg-overlay/60",
    transparent: "",
  };

  return (
    <div
      ref={(el) => {
        el?.toggleAttribute("inert", !active);
      }}
      data-state={active ? "open" : "closed"}
      className={merge(
        `sb fixed inset-0 z-50 overflow-y-auto transition-[background-color,backdrop-filter] duration-200 ease-[cubic-bezier(.16,1,.3,1)] ${!isAnimating ? backdropClasses[backdrop] : "bg-overlay/0 backdrop-blur-none"}`,
        classNames?.backdrop,
      )}
      style={mounted ? styles?.backdrop : { ...styles?.backdrop, display: "none" }}
    >
      {/* Grows with tall content (scrollBehavior="outside"), so the overlay scrolls. */}
      <div
        className={`relative flex min-h-full justify-center ${
          placement === "top" ? "items-start px-4 pb-4 max-sm:pt-4 sm:pt-16" : "items-center p-4"
        }`}
      >
        {/* Backdrop: mouse users can click outside to close; keyboard users have Escape. */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          onClick={closeOnOverlayClick ? requestClose : undefined}
        />
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-label={title ? undefined : ariaLabel}
          className={merge(
            `relative w-full ${sizeClasses[size]} ${outside ? "" : "max-h-[90vh]"} bg-content1 rounded-xl shadow-2xl
          border border-default-200/50 transition-[opacity,scale,translate] duration-200 ease-[cubic-bezier(.16,1,.3,1)]
          ${
            !isAnimating
              ? "scale-100 opacity-100 translate-y-0"
              : "scale-95 opacity-0 translate-y-4"
          }`,
            className,
            classNames?.base,
          )}
          style={styles?.base}
        >
          {/* Header */}
          {(title || showCloseButton) && (
            <div
              className={merge(
                "flex items-center justify-between p-6 border-b border-default-200/80 rounded-t-xl",
                classNames?.header,
              )}
              style={styles?.header}
            >
              {title && (
                <h2
                  id={titleId}
                  className={merge(
                    `sb min-w-0 text-xl font-bold text-default-900 transition-[opacity,translate] duration-200 ease-out ${!isAnimating ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"}`,
                    classNames?.title,
                  )}
                  style={{
                    transitionDelay: !isAnimating ? "40ms" : "0ms",
                    ...styles?.title,
                  }}
                >
                  {title}
                </h2>
              )}
              {showCloseButton && (
                <button
                  type="button"
                  aria-label={t("Close")}
                  onClick={() => requestClose()}
                  className={merge(
                    `sb-press sb-press-sm sb shrink-0 text-default-400 hover:text-default-600 transition-[opacity,translate,color,background-color,scale] duration-200 ease-out p-1 rounded-full hover:bg-default-100 ${!isAnimating ? "opacity-100 scale-100" : "opacity-0 scale-75"}`,
                    classNames?.closeButton,
                  )}
                  style={{
                    transitionDelay: !isAnimating ? "60ms" : "0ms",
                    ...styles?.closeButton,
                  }}
                >
                  {closeIcon ?? (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Content */}
          <div
            className={merge(
              `p-6 ${outside ? "" : "overflow-y-auto max-h-[calc(90vh-8rem)]"} custom-scrollbar transition-[opacity,translate] duration-200 ease-out ${!isAnimating ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`,
              classNames?.body,
            )}
            style={{ transitionDelay: !isAnimating ? "80ms" : "0ms", ...styles?.body }}
          >
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div
              className={merge(
                `border-t border-default-200/80 p-6 rounded-b-xl transition-[opacity,translate] duration-200 ease-out ${!isAnimating ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`,
                classNames?.footer,
              )}
              style={{ transitionDelay: !isAnimating ? "100ms" : "0ms", ...styles?.footer }}
            >
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

Modal.displayName = "Modal";

export default Modal;
