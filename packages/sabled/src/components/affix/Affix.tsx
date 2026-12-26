import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";

export interface AffixProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  classNames?: Partial<Record<"placeholder" | "base", string>>;
  styles?: Partial<Record<"placeholder" | "base", React.CSSProperties>>;

  /** Stick this far from the top of the scrolling area (px). Default 0. */
  offsetTop?: number;
  /** Stick to the bottom instead, this far from it (px). */
  offsetBottom?: number;
  /** Called when it starts or stops sticking. */
  onChange?: (stuck: boolean) => void;
}

/**
 * Keeps its content in view while the page scrolls past it (CSS sticky).
 * Gets `data-stuck` while stuck, so you can add a shadow:
 * `className="data-[stuck]:shadow-medium"`.
 */
const Affix = forwardRef<HTMLDivElement, AffixProps>(
  (
    { classNames, styles, offsetTop, offsetBottom, onChange, className, style, children, ...props },
    ref,
  ) => {
    const sentinel = useRef<HTMLSpanElement>(null);
    const [stuck, setStuck] = useState(false);
    const changed = useRef(onChange);
    changed.current = onChange;
    const bottom = offsetBottom !== undefined;
    const offset = (bottom ? offsetBottom : offsetTop) ?? 0;

    // an empty marker just before (or after) the content: once it leaves the
    // viewport past the offset, the content is stuck
    useEffect(() => {
      const el = sentinel.current;
      if (!el || typeof IntersectionObserver === "undefined") return;
      const io = new IntersectionObserver(
        ([entry]) => {
          const box = entry.boundingClientRect;
          const root = entry.rootBounds;
          const now =
            !entry.isIntersecting &&
            !!root &&
            (bottom ? box.top > root.bottom - offset : box.bottom < root.top + offset);
          setStuck((was) => {
            if (was !== now) changed.current?.(now);
            return now;
          });
        },
        { rootMargin: bottom ? `0px 0px -${offset}px 0px` : `-${offset}px 0px 0px 0px` },
      );
      io.observe(el);
      return () => io.disconnect();
    }, [offset, bottom]);

    const marker = (
      <span
        ref={sentinel}
        aria-hidden
        className={merge(cx("block h-px", bottom ? "-mt-px" : "-mb-px"), classNames?.placeholder)}
        style={styles?.placeholder}
      />
    );
    return (
      <>
        {!bottom && marker}
        <div
          ref={ref}
          data-stuck={stuck || undefined}
          className={merge("sb sticky z-10 transition-shadow", className, classNames?.base)}
          style={{
            ...(bottom ? { bottom: offset, ...style } : { top: offset, ...style }),
            ...styles?.base,
          }}
          {...props}
        >
          {children}
        </div>
        {bottom && marker}
      </>
    );
  },
);
Affix.displayName = "Affix";
export default Affix;
