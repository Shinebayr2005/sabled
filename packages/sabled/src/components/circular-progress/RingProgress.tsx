import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { stroke, type Color } from "./CircularProgress";

export interface RingSection {
  value: number;
  color: Color | string;
  label?: string;
}
export interface RingProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  classNames?: Partial<Record<"base" | "svg" | "track" | "segment" | "label", string>>;
  styles?: Partial<Record<"base" | "svg" | "track" | "segment" | "label", React.CSSProperties>>;

  /** Parts of the ring, each a percentage of the whole. */
  sections: RingSection[];
  size?: number;
  thickness?: number;
  /** Centre content. */
  label?: React.ReactNode;
  "aria-label"?: string;
}

const isToken = (c: string): c is Color => c in stroke;

/** A ring split into coloured parts (budget breakdowns, disk usage). */
const RingProgress = forwardRef<HTMLDivElement, RingProgressProps>(
  (
    {
      classNames,
      styles,
      sections,
      size = 120,
      thickness = 12,
      label,
      "aria-label": ariaLabel,
      className,
      ...props
    },
    ref,
  ) => {
    const r = (size - thickness) / 2;
    const c = 2 * Math.PI * r;
    let acc = 0;
    const desc = sections.map((s) => `${s.label ?? s.color}: ${s.value}%`).join(", ");
    return (
      <div
        ref={ref}
        role="img"
        aria-label={ariaLabel ? `${ariaLabel}. ${desc}` : desc}
        className={merge("sb relative inline-flex", className, classNames?.base)}
        style={{ width: size, height: size, ...styles?.base }}
        {...props}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className={merge("-rotate-90", classNames?.svg)}
          style={styles?.svg}
          aria-hidden
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={thickness}
            className={merge("stroke-default-200", classNames?.track)}
            style={styles?.track}
          />
          {sections.map((s, i) => {
            const len = (Math.max(0, s.value) / 100) * c;
            const el = (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                strokeWidth={thickness}
                stroke={isToken(s.color) ? "currentColor" : s.color}
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-acc}
                className={merge(
                  cx(isToken(s.color) ? stroke[s.color] : undefined),
                  classNames?.segment,
                )}
                style={styles?.segment}
              />
            );
            acc += len;
            return el;
          })}
        </svg>
        {label && (
          <div
            className={merge(
              "absolute inset-0 flex items-center justify-center text-center",
              classNames?.label,
            )}
            style={styles?.label}
          >
            {label}
          </div>
        )}
      </div>
    );
  },
);
RingProgress.displayName = "RingProgress";

export default RingProgress;
