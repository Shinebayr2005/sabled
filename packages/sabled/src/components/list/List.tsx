import "../../styles/base.css";
import "./styles.css";
import React, { createContext, forwardRef, useContext } from "react";
import { cx, merge } from "../../utils/cx";
import { space, type Space } from "../../utils/layout";

export interface ListProps extends React.HTMLAttributes<HTMLUListElement | HTMLOListElement> {
  /** Numbered list (`<ol>`). */
  ordered?: boolean;
  /** Marker style. Defaults to `disc` (or `decimal` when ordered); `none` hides it. */
  marker?: "disc" | "circle" | "square" | "decimal" | "alpha" | "roman" | "none";
  /** An icon for every item instead of the marker (items can override it). */
  icon?: React.ReactNode;
  /** Space between items. */
  spacing?: Space;
  /** Number to start an ordered list at. */
  start?: number;
}

export interface ListItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  classNames?: Partial<Record<"base" | "icon" | "content", string>>;
  styles?: Partial<Record<"base" | "icon" | "content", React.CSSProperties>>;

  /** Icon for this item, in place of the list's icon or marker. */
  icon?: React.ReactNode;
}

const ListIcon = createContext<React.ReactNode>(null);

const markers = {
  disc: "list-disc",
  circle: "list-[circle]",
  square: "list-[square]",
  decimal: "list-decimal",
  alpha: "list-[lower-alpha]",
  roman: "list-[lower-roman]",
  none: "list-none",
};

/** A bulleted, numbered or icon list. */
const List = forwardRef<HTMLUListElement | HTMLOListElement, ListProps>(
  ({ ordered = false, marker, icon, spacing = "xs", start, className, style, ...props }, ref) => {
    const Tag = ordered ? "ol" : "ul";
    const kind = icon ? "none" : (marker ?? (ordered ? "decimal" : "disc"));
    return (
      <ListIcon.Provider value={icon ?? null}>
        <Tag
          ref={ref as React.Ref<HTMLUListElement & HTMLOListElement>}
          start={ordered ? start : undefined}
          className={merge(
            cx(
              "sb m-0 flex flex-col text-foreground marker:text-default-400",
              markers[kind],
              kind === "none" ? "ps-0" : "ps-5",
            ),
            className,
          )}
          style={{ gap: space(spacing), ...style }}
          {...props}
        />
      </ListIcon.Provider>
    );
  },
);
List.displayName = "List";

/** One entry of a List. */
export const ListItem = forwardRef<HTMLLIElement, ListItemProps>(
  ({ classNames, styles, icon, className, children, ...props }, ref) => {
    const shared = useContext(ListIcon);
    const shown = icon ?? shared;
    if (!shown)
      return (
        <li
          ref={ref}
          className={merge("sb ps-1", className, classNames?.base)}
          {...props}
          style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
        >
          {children}
        </li>
      );
    return (
      <li
        ref={ref}
        className={merge("sb flex items-start gap-2", className, classNames?.base)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <span
          aria-hidden
          className={merge("mt-[0.2em] inline-flex shrink-0", classNames?.icon)}
          style={styles?.icon}
        >
          {shown}
        </span>
        <span className={merge("min-w-0", classNames?.content)} style={styles?.content}>
          {children}
        </span>
      </li>
    );
  },
);
ListItem.displayName = "ListItem";

export default List;
