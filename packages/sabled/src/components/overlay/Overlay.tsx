import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";

export interface OverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  classNames?: Partial<Record<"base" | "backdrop" | "content", string>>;
  styles?: Partial<Record<"base" | "backdrop" | "content", React.CSSProperties>>;

  /** Cover the viewport instead of the nearest positioned parent. */
  fixed?: boolean;
  /** 0-1. Default 0.6. */
  opacity?: number;
  /** Background blur in px. */
  blur?: number;
  /** CSS colour. Default the theme's overlay colour. */
  color?: string;
  /** Gradient instead of a flat colour. */
  gradient?: string;
  zIndex?: number;
  /** Centre the children on top. */
  center?: boolean;
  children?: React.ReactNode;
}

/** A dimming layer over its parent or the page, for custom modals and image captions. */
const Overlay = forwardRef<HTMLDivElement, OverlayProps>(
  (
    {
      classNames,
      styles,
      fixed = false,
      opacity = 0.6,
      blur,
      color,
      gradient,
      zIndex = 10,
      center = false,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      className={merge(
        cx(
          "sb inset-0",
          fixed ? "fixed" : "absolute",
          center && "flex items-center justify-center",
        ),
        className,
        classNames?.base,
      )}
      style={{
        zIndex,
        backdropFilter: blur ? `blur(${blur}px)` : undefined,
        ...style,
        ...styles?.base,
      }}
      {...props}
    >
      <span
        aria-hidden
        className={merge(
          cx("absolute inset-0", !color && !gradient && "bg-overlay"),
          classNames?.backdrop,
        )}
        style={{ opacity, background: gradient ?? color, ...styles?.backdrop }}
      />
      {children && (
        <div className={merge("relative", classNames?.content)} style={styles?.content}>
          {children}
        </div>
      )}
    </div>
  ),
);
Overlay.displayName = "Overlay";
export default Overlay;
