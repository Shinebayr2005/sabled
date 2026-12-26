import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { cx, merge } from "../../utils/cx";

export interface ToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Required name, e.g. "Text formatting". */
  "aria-label": string;
  orientation?: "horizontal" | "vertical";
  /** Wrap around at the ends. Default true. */
  loop?: boolean;
  children: React.ReactNode;
}

const ToolbarOrientation = React.createContext<"horizontal" | "vertical">("horizontal");

const ITEMS =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"]), [data-toolbar-item]';

/**
 * Groups controls into one tab stop: Tab enters and leaves, arrow keys move
 * between the controls, Home/End jump to the ends (WAI-ARIA toolbar).
 */
const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(
  (
    { orientation = "horizontal", loop = true, className, children, onKeyDown, onFocus, ...props },
    ref,
  ) => {
    const box = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => box.current!, []);
    const items = () =>
      [...(box.current?.querySelectorAll<HTMLElement>(ITEMS) ?? [])].filter(
        (el) =>
          !el.closest("[role=menu], [role=listbox], [role=dialog]") ||
          el.closest("[role=toolbar]") === box.current,
      );
    // only one item is tabbable: the last one used
    const roving = (active: HTMLElement) =>
      items().forEach((el) => el.setAttribute("tabindex", el === active ? "0" : "-1"));
    useEffect(() => {
      const list = items();
      const current = list.find((el) => el.getAttribute("tabindex") === "0") ?? list[0];
      if (current) roving(current);
    });
    return (
      <div
        ref={box}
        role="toolbar"
        aria-orientation={orientation}
        className={merge(
          cx(
            "sb flex gap-1",
            orientation === "vertical"
              ? "flex flex-col items-stretch"
              : "inline-flex flex-wrap items-center",
          ),
          className,
        )}
        onFocus={(e) => {
          onFocus?.(e);
          if (e.target !== box.current && items().includes(e.target as HTMLElement))
            roving(e.target as HTMLElement);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented) return;
          const tag = (e.target as HTMLElement).tagName;
          const list = items();
          const i = list.indexOf(e.target as HTMLElement);
          if (i < 0) return;
          const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
          const prev = orientation === "vertical" ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
          const next = orientation === "vertical" ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
          // let text inputs keep their own arrow keys
          if (
            (tag === "INPUT" || tag === "TEXTAREA") &&
            (e.key === "ArrowLeft" || e.key === "ArrowRight")
          )
            return;
          let to = -1;
          if (e.key === next) to = i + 1 >= list.length ? (loop ? 0 : i) : i + 1;
          else if (e.key === prev) to = i - 1 < 0 ? (loop ? list.length - 1 : i) : i - 1;
          else if (e.key === "Home") to = 0;
          else if (e.key === "End") to = list.length - 1;
          if (to < 0) return;
          e.preventDefault();
          list[to].focus();
        }}
        {...props}
      >
        <ToolbarOrientation.Provider value={orientation}>{children}</ToolbarOrientation.Provider>
      </div>
    );
  },
);
Toolbar.displayName = "Toolbar";

/** A thin divider between toolbar groups. */
export const ToolbarSeparator = ({ className }: { className?: string }) => {
  const horizontal = React.useContext(ToolbarOrientation) === "vertical";
  return (
    <span
      role="separator"
      aria-orientation={horizontal ? "horizontal" : "vertical"}
      className={merge(
        cx(
          "shrink-0 bg-default-200",
          horizontal ? "mx-1 my-1 h-px self-stretch" : "mx-1 h-5 w-px self-center",
        ),
        className,
      )}
    />
  );
};

export default Toolbar;
