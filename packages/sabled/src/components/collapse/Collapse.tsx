import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useState } from "react";
import { merge } from "../../utils/cx";

export interface CollapseProps extends React.HTMLAttributes<HTMLDivElement> {
  classNames?: Partial<Record<"base" | "content", string>>;
  styles?: Partial<Record<"base" | "content", React.CSSProperties>>;

  /** Shown (expanded) or hidden. */
  open: boolean;
  /** Animation length in ms. Default 200 (0 with reduced motion). */
  duration?: number;
  /** Keep the content in the DOM while closed (hidden). Default true. */
  keepMounted?: boolean;
  /** Fade as well as slide. Default true. */
  fade?: boolean;
  onTransitionEnd?: () => void;
  children?: React.ReactNode;
}

const reduced = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Opens and closes its content with a height animation (CSS grid rows, so
 * any content works without measuring). Closed content is
 * `visibility: hidden`, so it is out of the tab order and the a11y tree.
 */
const Collapse = forwardRef<HTMLDivElement, CollapseProps>(
  (
    {
      classNames,
      styles,
      open,
      duration = 200,
      keepMounted = true,
      fade = true,
      onTransitionEnd,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const ms = reduced() ? 0 : duration;
    const [rendered, setRendered] = useState(open);
    if (open && !rendered) setRendered(true);
    if (!open && rendered && !keepMounted && ms === 0) setRendered(false);
    return (
      <div
        ref={ref}
        data-state={open ? "open" : "closed"}
        className={merge("sb grid", className, classNames?.base)}
        style={{
          gridTemplateRows: open ? "1fr" : "0fr",
          opacity: fade && !open ? 0 : undefined,
          visibility: open ? undefined : "hidden",
          transition: ms
            ? `grid-template-rows ${ms}ms ease, opacity ${ms}ms ease, visibility 0s linear ${open ? 0 : ms}ms`
            : undefined,
          ...style,
          ...styles?.base,
        }}
        onTransitionEnd={(e) => {
          if (e.target !== e.currentTarget || e.propertyName !== "grid-template-rows") return;
          if (!open && !keepMounted) setRendered(false);
          onTransitionEnd?.();
        }}
        {...props}
      >
        <div
          className={merge("min-h-0 overflow-hidden", classNames?.content)}
          style={styles?.content}
        >
          {rendered && children}
        </div>
      </div>
    );
  },
);
Collapse.displayName = "Collapse";

export interface TransitionProps {
  /** Mounted and shown. */
  show: boolean;
  /** Preset. Default "fade". */
  transition?: "fade" | "scale" | "slide-up" | "slide-down" | "slide-left" | "slide-right" | "pop";
  /** Ms. Default 180. */
  duration?: number;
  /** Keep in the DOM (hidden) when not shown. */
  keepMounted?: boolean;
  /** A single element; it receives the animated style. */
  children: React.ReactElement<{ style?: React.CSSProperties; hidden?: boolean }>;
}

const presets: Record<NonNullable<TransitionProps["transition"]>, React.CSSProperties> = {
  fade: { opacity: 0 },
  scale: { opacity: 0, transform: "scale(0.95)" },
  pop: { opacity: 0, transform: "scale(0.9) translateY(4px)" },
  "slide-up": { opacity: 0, transform: "translateY(12px)" },
  "slide-down": { opacity: 0, transform: "translateY(-12px)" },
  "slide-left": { opacity: 0, transform: "translateX(12px)" },
  "slide-right": { opacity: 0, transform: "translateX(-12px)" },
};

/** Animates a child in and out with a preset (fade, scale, slide…). */
export function Transition({
  show,
  transition = "fade",
  duration = 180,
  keepMounted = false,
  children,
}: TransitionProps) {
  const [mounted, setMounted] = useState(show);
  const [entered, setEntered] = useState(show);
  if (show && !mounted) setMounted(true);
  if (!show && entered) setEntered(false);
  useEffect(() => {
    if (show) {
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)));
      return () => cancelAnimationFrame(raf);
    }
    const t = setTimeout(() => setMounted(false), reduced() ? 0 : duration);
    return () => clearTimeout(t);
  }, [show, duration]);
  if (!mounted && !keepMounted) return null;
  const hiddenStyle = entered ? {} : presets[transition];
  return React.cloneElement(children, {
    hidden: !mounted || undefined,
    style: {
      transition: reduced()
        ? undefined
        : `opacity ${duration}ms ease, transform ${duration}ms ease`,
      ...hiddenStyle,
      ...children.props.style,
    },
  });
}

export default Collapse;
