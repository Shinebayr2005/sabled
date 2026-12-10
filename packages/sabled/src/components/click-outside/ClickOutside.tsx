import "../../styles/base.css";
import React, { forwardRef, useImperativeHandle, useRef } from "react";
import { useDismiss } from "../../hooks/useDismiss";

export interface ClickOutsideProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Called on a press outside, or Escape (with the reason). */
  onDismiss: (reason: "outside" | "escape") => void;
  /** Listen only while true. Default true. */
  active?: boolean;
  /** Elements that count as inside (e.g. the button that opened it). */
  ignore?: React.RefObject<HTMLElement | null>[];
  children: React.ReactNode;
}

/** Tells you when the user presses outside its children or hits Escape (custom popups, inline editors). */
const ClickOutside = forwardRef<HTMLDivElement, ClickOutsideProps>(
  ({ onDismiss, active = true, ignore = [], children, ...props }, ref) => {
    const box = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => box.current!, []);
    useDismiss(active, [box, ...ignore], onDismiss);
    return (
      <div ref={box} {...props}>
        {children}
      </div>
    );
  },
);
ClickOutside.displayName = "ClickOutside";
export default ClickOutside;
