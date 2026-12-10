import "../../styles/base.css";
import React, { forwardRef, useImperativeHandle, useRef } from "react";
import { useFocusTrap } from "../../hooks/useFocusTrap";

export interface FocusTrapProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Trap focus while true. Default true. */
  active?: boolean;
  children: React.ReactNode;
}

/**
 * Keeps Tab and Shift+Tab inside its children while active, focuses
 * `[data-autofocus]` (or the first focusable element) on start, and gives
 * focus back afterwards. For custom dialogs and popups.
 */
const FocusTrap = forwardRef<HTMLDivElement, FocusTrapProps>(
  ({ active = true, children, ...props }, ref) => {
    const box = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => box.current!, []);
    useFocusTrap(box, active);
    return (
      <div ref={box} {...props}>
        {children}
      </div>
    );
  },
);
FocusTrap.displayName = "FocusTrap";
export default FocusTrap;
