import "../../styles/base.css";
import "./styles.css";
import React, {
  forwardRef,
  useImperativeHandle,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { toLegacySize } from "../../utils/props";
import { lockScroll, unlockScroll } from "../../utils/scrollLock";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { legacySize, renamed } from "../../utils/deprecate";

/** Inner parts of Modal that `classNames` can style. */
export type ModalSlot =
  "backdrop" | "base" | "header" | "title" | "closeButton" | "body" | "footer";

export interface ModalProps {
  /** Extra classes for the dialog panel. */
  className?: string;
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<ModalSlot, string>>;
  open?: boolean;
  /** @deprecated Use `open`. Removed in 1.0. */
  isOpen?: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "small" | "medium" | "large" | "xlarge";
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
  /** Where the dialog sits: centred (default) or near the top of the screen. */
  placement?: "center" | "top";
  /** Long content: "inside" scrolls the body (default), "outside" scrolls the whole page overlay. */
  scrollBehavior?: "inside" | "outside";
  /** Backdrop look: "blur" (default), "opaque" (dim, no blur) or "transparent". */
  backdrop?: "blur" | "opaque" | "transparent";
}

const Modal = forwardRef<HTMLDivElement, ModalProps>(function Modal(
  {
    open: rawIsOpen = false,
    isOpen: legacyIsOpen,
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
    className = "",
    classNames,
  },
  ref,
) {
  const isOpen = renamed("Modal", "isOpen", "open", legacyIsOpen, rawIsOpen);
  const size = toLegacySize<"small" | "medium" | "large" | "xlarge">(legacySize("Modal", sizeProp));
  const modalRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => modalRef.current as HTMLDivElement);
  const [isVisible, setIsVisible] = useState(isOpen);
  // true = "out" pose (scaled down, transparent); the enter animation flips it
  const [isAnimating, setIsAnimating] = useState(true);
  const [prevOpen, setPrevOpen] = useState(isOpen);
  const closingRef = useRef(false);
  const scrollLockedRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const titleId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useFocusTrap(modalRef, isVisible);

  const sizeClasses = {
    small: "max-w-md",
    medium: "max-w-lg",
    large: "max-w-2xl",
    xlarge: "max-w-4xl",
  };

  // React to isOpen changes during render (instead of setState in an effect).
  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen) {
      setIsVisible(true);
      setIsAnimating(true);
    } else if (isVisible) {
      setIsAnimating(true); // parent closed it: animate out
    }
  }

  const restoreBodyScroll = useCallback(() => {
    if (scrollLockedRef.current) {
      scrollLockedRef.current = false;
      unlockScroll();
    }
  }, []);

  // Open: lock page scroll, then play the enter transition on the next frames.
  useEffect(() => {
    if (!isOpen) return;
    closingRef.current = false;
    if (!scrollLockedRef.current) {
      scrollLockedRef.current = true;
      lockScroll();
    }
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setIsAnimating(false));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [isOpen]);

  // Closed by the parent: unmount after the exit transition.
  useEffect(() => {
    if (isOpen || !isVisible) return;
    const t = setTimeout(() => {
      setIsVisible(false);
      restoreBodyScroll();
    }, 200);
    return () => clearTimeout(t);
  }, [isOpen, isVisible, restoreBodyScroll]);

  // Never leave the page scroll-locked if we unmount while open
  useEffect(() => restoreBodyScroll, [restoreBodyScroll]);

  // Closed by the user (Escape, backdrop, close button): animate out, then tell the parent.
  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setIsAnimating(true);
    setTimeout(() => {
      setIsVisible(false);
      restoreBodyScroll();
      onCloseRef.current();
    }, 200); // match the 200ms exit transition
  }, [restoreBodyScroll]);

  useEffect(() => {
    if (!isVisible || !closeOnEscape) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isVisible, closeOnEscape, requestClose]);

  if (!isVisible) return null;

  const outside = scrollBehavior === "outside";
  const backdropClasses = {
    blur: "bg-overlay/60 backdrop-blur-md",
    opaque: "bg-overlay/60",
    transparent: "",
  };

  return (
    <div
      className={`sb fixed inset-0 z-50 overflow-y-auto transition-all duration-200 ease-[cubic-bezier(.16,1,.3,1)] ${
        !isAnimating ? backdropClasses[backdrop] : "bg-overlay/0 backdrop-blur-none"
      } ${classNames?.backdrop ?? ""}`}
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
          className={`
          relative w-full ${sizeClasses[size]} ${outside ? "" : "max-h-[90vh]"} bg-content1 rounded-xl shadow-2xl
          border border-default-200/50 transition-all duration-200 ease-[cubic-bezier(.16,1,.3,1)]
          ${
            !isAnimating
              ? "scale-100 opacity-100 translate-y-0"
              : "scale-95 opacity-0 translate-y-4"
          }
          ${className} ${classNames?.base ?? ""}
        `}
        >
          {/* Header */}
          {(title || showCloseButton) && (
            <div
              className={`flex items-center justify-between p-6 border-b border-default-200/80 rounded-t-xl ${classNames?.header ?? ""}`}
            >
              {title && (
                <h2
                  id={titleId}
                  className={`sb text-xl font-bold text-default-900 transition-[opacity,translate] duration-200 ease-out ${
                    !isAnimating ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
                  } ${classNames?.title ?? ""}`}
                  style={{ transitionDelay: !isAnimating ? "40ms" : "0ms" }}
                >
                  {title}
                </h2>
              )}
              {showCloseButton && (
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => requestClose()}
                  className={`sb-press sb-press-sm sb text-default-400 hover:text-default-600 transition-[opacity,translate,color,background-color,scale] duration-200 ease-out p-1 rounded-full hover:bg-default-100 ${
                    !isAnimating ? "opacity-100 scale-100" : "opacity-0 scale-75"
                  } ${classNames?.closeButton ?? ""}`}
                  style={{ transitionDelay: !isAnimating ? "60ms" : "0ms" }}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
          )}

          {/* Content */}
          <div
            className={`p-6 ${outside ? "" : "overflow-y-auto max-h-[calc(90vh-8rem)]"} custom-scrollbar transition-[opacity,translate] duration-200 ease-out ${
              !isAnimating ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            } ${classNames?.body ?? ""}`}
            style={{ transitionDelay: !isAnimating ? "80ms" : "0ms" }}
          >
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div
              className={`border-t border-default-200/80 p-6 rounded-b-xl transition-[opacity,translate] duration-200 ease-out ${
                !isAnimating ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              } ${classNames?.footer ?? ""}`}
              style={{ transitionDelay: !isAnimating ? "100ms" : "0ms" }}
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
