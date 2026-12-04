import React, { useEffect, useId, useRef, useState } from "react";
import { toLegacySize } from "../../utils/props";
import { useFocusTrap } from "../../hooks/useFocusTrap";

// Shared across all Modal instances so stacked/nested modals lock the page
// once and only unlock it when the last one closes.
let scrollLockCount = 0;
let savedBodyOverflow = "";

const lockBodyScroll = () => {
  if (scrollLockCount++ === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
};

const unlockBodyScroll = () => {
  if (scrollLockCount > 0 && --scrollLockCount === 0) {
    document.body.style.overflow = savedBodyOverflow;
  }
};

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "small" | "medium" | "large" | "xlarge";
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size: sizeProp = "md",
  closeOnOverlayClick = true,
  closeOnEscape = true,
  showCloseButton = true,
}) => {
  const size = toLegacySize<"small" | "medium" | "large" | "xlarge">(sizeProp);
  const modalRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const closingRef = useRef(false);
  const scrollLockedRef = useRef(false);
  const titleId = useId();

  useFocusTrap(modalRef, isVisible);

  const sizeClasses = {
    small: "max-w-md",
    medium: "max-w-lg",
    large: "max-w-2xl",
    xlarge: "max-w-4xl",
  };

  // Handle open animation
  useEffect(() => {
    if (isOpen) {
      closingRef.current = false;
      setIsVisible(true);
      // Disable body scroll immediately
      if (!scrollLockedRef.current) {
        scrollLockedRef.current = true;
        lockBodyScroll();
      }

      // Start with closed state
      setIsAnimating(true);

      // Use requestAnimationFrame for better timing
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(false);
        });
      });
    } else if (!isOpen && isVisible) {
      // Parent closed the modal: animate out, but don't call onClose again
      handleClose(false);
    }
  }, [isOpen]);

  // Handle close animation
  const restoreBodyScroll = () => {
    if (scrollLockedRef.current) {
      scrollLockedRef.current = false;
      unlockBodyScroll();
    }
  };

  // Never leave the page scroll-locked if we unmount while open
  useEffect(() => restoreBodyScroll, []);

  const handleClose = (notifyParent = true) => {
    if (closingRef.current) return;
    closingRef.current = true;
    setIsAnimating(true);

    setTimeout(() => {
      setIsVisible(false);
      setIsAnimating(false);
      restoreBodyScroll();
      if (notifyParent) onClose();
    }, 300); // Match animation duration
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (closeOnEscape && e.key === "Escape") {
        handleClose();
      }
    };

    if (isVisible) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isVisible, closeOnEscape]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      handleClose();
    }
  };

  if (!isVisible) return null;

  return (
    <div
      className={`sb fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ease-out ${
        !isAnimating ? "bg-overlay/60 backdrop-blur-md" : "bg-overlay/0 backdrop-blur-none"
      }`}
      onClick={handleOverlayClick}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={`
          relative w-full ${sizeClasses[size]} max-h-[90vh] bg-content1 rounded-xl shadow-2xl
          border border-default-200/50 transition-all duration-300 ease-out
          ${
            !isAnimating
              ? "scale-100 opacity-100 translate-y-0"
              : "scale-95 opacity-0 translate-y-4"
          }
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between p-6 border-b border-default-200/80 bg-gradient-to-r from-default-50/50 to-content1/50 rounded-t-xl">
            {title && (
              <h2
                id={titleId}
                className={`sb text-xl font-bold text-default-900 transition-all duration-400 ease-out ${
                  !isAnimating ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
                }`}
                style={{ transitionDelay: !isAnimating ? "100ms" : "0ms" }}
              >
                {title}
              </h2>
            )}
            {showCloseButton && (
              <button
                type="button"
                aria-label="Close"
                onClick={() => handleClose()}
                className={`sb text-default-400 hover:text-default-600 transition-all duration-400 ease-out p-1 rounded-full hover:bg-default-100 active:scale-95 ${
                  !isAnimating ? "opacity-100 scale-100" : "opacity-0 scale-75"
                }`}
                style={{ transitionDelay: !isAnimating ? "150ms" : "0ms" }}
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
          className={`p-6 overflow-y-auto max-h-[calc(90vh-8rem)] custom-scrollbar transition-all duration-400 ease-out ${
            !isAnimating ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          style={{ transitionDelay: !isAnimating ? "200ms" : "0ms" }}
        >
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div
            className={`border-t border-default-200/80 p-6 bg-gradient-to-r from-default-50/50 to-content1/50 rounded-b-xl transition-all duration-400 ease-out ${
              !isAnimating ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
            style={{ transitionDelay: !isAnimating ? "250ms" : "0ms" }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
