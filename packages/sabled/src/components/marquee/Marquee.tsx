import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";

export interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  classNames?: Partial<Record<"base" | "track", string>>;
  styles?: Partial<Record<"base" | "track", React.CSSProperties>>;

  children: React.ReactNode;
  /** Seconds for one full loop. Default 30. */
  duration?: number;
  /** Scroll the other way. */
  reverse?: boolean;
  vertical?: boolean;
  /** Pause while hovered or focused. Default true. */
  pauseOnHover?: boolean;
  /** Fade the edges. Default true. */
  fade?: boolean;
  /** Space between items (CSS length). Default "2rem". */
  gap?: string;
  /** Copies of the content in the track. Default 2. */
  repeat?: number;
}

/**
 * Content that scrolls forever (logo walls, tickers). Pure CSS; stops
 * moving for people who prefer reduced motion. Copies are hidden from
 * screen readers so the content is read once.
 */
const Marquee = forwardRef<HTMLDivElement, MarqueeProps>(
  (
    {
      classNames,
      styles,
      children,
      duration = 30,
      reverse = false,
      vertical = false,
      pauseOnHover = true,
      fade = true,
      gap = "2rem",
      repeat = 2,
      className,
      style,
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      className={merge(
        cx(
          "sb sb-marquee flex min-w-0 overflow-hidden",
          vertical ? "flex-col" : "flex-row",
          pauseOnHover && "sb-marquee-pause",
          fade && (vertical ? "sb-marquee-fade-y" : "sb-marquee-fade-x"),
        ),
        className,
        classNames?.base,
      )}
      style={{
        ...({
          "--sb-marquee-gap": gap,
          "--sb-marquee-duration": `${duration}s`,
          gap,
          ...style,
        } as React.CSSProperties),
        ...styles?.base,
      }}
      {...props}
    >
      {Array.from({ length: repeat }, (_, i) => (
        <div
          key={i}
          aria-hidden={i > 0 || undefined}
          className={merge(
            cx(
              "sb-marquee-track flex shrink-0 justify-around",
              vertical ? "flex-col sb-marquee-y" : "flex-row sb-marquee-x",
              reverse && "sb-marquee-reverse",
            ),
            classNames?.track,
          )}
          style={{ gap, ...styles?.track }}
        >
          {children}
        </div>
      ))}
    </div>
  ),
);
Marquee.displayName = "Marquee";
export default Marquee;
