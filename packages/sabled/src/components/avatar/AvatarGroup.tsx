import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import type { AvatarProps, AvatarRadius, AvatarSize } from "./Avatar";
import { t, useWords } from "../../utils/locale";

export interface AvatarGroupProps {
  classNames?: Partial<Record<"base" | "count", string>>;
  styles?: Partial<Record<"base" | "count", React.CSSProperties>>;

  /** `<Avatar>` elements. */
  children: React.ReactNode;
  /** Most avatars shown; the rest become a "+N" count. */
  max?: number;
  /** The real number of people, when you only pass some of them. */
  total?: number;
  /** Size for every avatar in the group. Default: the first avatar's size, else "md". */
  size?: AvatarSize;
  radius?: AvatarRadius;
  /** Lay avatars side by side with a gap instead of overlapping. */
  grid?: boolean;
  /** Draw the "+N" yourself. */
  renderCount?: (count: number) => React.ReactNode;
  /** Names the group for screen readers, e.g. "Project members". */
  "aria-label"?: string;
  className?: string;
}

const countSize: Record<AvatarSize, string> = {
  sm: "min-w-8 h-8 px-1 text-xs",
  md: "min-w-10 h-10 px-1.5 text-sm",
  lg: "min-w-14 h-14 px-2 text-base",
};
// enough overlap to read as a stack, little enough to keep initials whole
const overlap: Record<AvatarSize, string> = { sm: "-ms-1.5", md: "-ms-2", lg: "-ms-3" };
const radiusClass: Record<AvatarRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

/** A row of avatars that overlap, with a count for the people that don't fit. */
const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  {
    classNames,
    styles,
    children,
    max = 5,
    total,
    size: sizeProp,
    radius = "full",
    grid: isGrid = false,
    renderCount,
    "aria-label": ariaLabel,
    className,
  },
  ref,
) {
  useWords();
  const items = React.Children.toArray(children).filter(
    React.isValidElement,
  ) as React.ReactElement<AvatarProps>[];
  // a group of size="sm" avatars is a small group, even without its own size
  const size: AvatarSize =
    sizeProp ?? (overlap[items[0]?.props.size as AvatarSize] ? items[0].props.size! : "md");
  const shown = items.slice(0, max);
  const extra = (total ?? items.length) - shown.length;
  // a ring in the page colour separates overlapping avatars
  const gapRing = isGrid ? "" : "ring-2 ring-background";

  return (
    <div
      ref={ref}
      role="group"
      aria-label={ariaLabel}
      className={merge(
        cx("sb flex items-center", isGrid ? "flex-wrap gap-2" : ""),
        className,
        classNames?.base,
      )}
      style={styles?.base}
    >
      {shown.map((child, i) =>
        React.cloneElement(child, {
          size: child.props.size ?? size,
          radius: child.props.radius ?? radius,
          className: merge(
            cx(
              gapRing,
              !isGrid && i > 0 && (overlap[child.props.size as AvatarSize] ?? overlap[size]),
              !isGrid &&
                "relative [@media(hover:hover)]:hover:z-10 [@media(hover:hover)]:hover:-translate-y-1",
            ),
            child.props.className,
          ),
        }),
      )}
      {extra > 0 &&
        (renderCount ? (
          renderCount(extra)
        ) : (
          <span
            role="img"
            aria-label={t("{1} more", extra)}
            className={merge(
              cx(
                "inline-flex shrink-0 items-center justify-center bg-default-100 font-medium text-default-700",
                countSize[size],
                radiusClass[radius],
                gapRing,
                !isGrid && overlap[size],
              ),
              classNames?.count,
            )}
            style={styles?.count}
          >
            +{extra}
          </span>
        ))}
    </div>
  );
});

AvatarGroup.displayName = "AvatarGroup";

export default AvatarGroup;
