import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx } from "../../utils/cx";
import { renamed, warnOnce } from "../../utils/deprecate";

export type SkeletonAnimation = "pulse" | "wave" | "none";
export type SkeletonRadius = "none" | "sm" | "md" | "lg" | "full";

/** Inner parts of Skeleton that `classNames` can style. */
export type SkeletonSlot = "base" | "line";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Show the real content (`children`) instead of the placeholder. */
  loaded?: boolean;
  /** @deprecated Use `loaded`. Removed in 1.0. */
  isLoaded?: boolean;
  /**
   * Draw a paragraph of this many text lines (the last one shorter).
   * Without it, size the block with `className` or wrap the content it stands for.
   */
  lines?: number;
  /** @deprecated Use `radius="full"` with a square size (`className="size-10"`). Removed in 1.0. */
  circle?: boolean;
  animation?: SkeletonAnimation;
  radius?: SkeletonRadius;
  /** Announced while loading. Pass "" on extra blocks so a page says it once. */
  label?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<SkeletonSlot, string>>;
}

const radiusClass: Record<SkeletonRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

const animationClass: Record<SkeletonAnimation, string> = {
  pulse: "sb-skeleton-pulse",
  wave: "sb-skeleton-wave",
  none: "",
};

/**
 * A placeholder shaped like the content that is loading. Wrap the content to
 * keep its exact size, or draw lines and circles on their own.
 */
const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      loaded: rawIsLoaded = false,
      isLoaded: legacyIsLoaded,
      lines,
      circle: legacyCircle,
      animation = "pulse",
      radius,
      label = "Loading",
      className,
      classNames,
      children,
      ...props
    },
    ref,
  ) => {
    const isLoaded = renamed("Skeleton", "isLoaded", "loaded", legacyIsLoaded, rawIsLoaded);
    if (legacyCircle !== undefined)
      warnOnce(
        "Skeleton.circle",
        'Skeleton: `circle` is deprecated, use `radius="full"` with a square size. It will be removed in 1.0.',
      );
    const circle = !!legacyCircle;
    if (isLoaded) return <>{children}</>;

    // One announcement is enough: extra blocks can pass label="" to stay silent.
    const live = label
      ? { role: "status", "aria-label": label, "aria-busy": true }
      : { "aria-hidden": true };

    const block = cx("sb relative overflow-hidden bg-default-200", animationClass[animation]);

    if (lines !== undefined) {
      return (
        <div
          ref={ref}
          {...live}
          className={cx("sb flex w-full flex-col gap-2.5", className, classNames?.base)}
          {...props}
        >
          {Array.from({ length: Math.max(1, lines) }, (_, i) => (
            <div
              key={i}
              aria-hidden
              className={cx(
                block,
                radiusClass[radius ?? "md"],
                "h-3",
                i === lines - 1 && lines > 1 ? "w-3/5" : "w-full",
                classNames?.line,
              )}
            />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        {...live}
        className={cx(
          block,
          radiusClass[radius ?? (circle ? "full" : "lg")],
          circle && "aspect-square",
          className,
          classNames?.base,
        )}
        {...props}
      >
        {/* the hidden content gives the placeholder its exact size */}
        {children != null && (
          <div aria-hidden className="invisible">
            {children}
          </div>
        )}
      </div>
    );
  },
);

Skeleton.displayName = "Skeleton";

export default Skeleton;
