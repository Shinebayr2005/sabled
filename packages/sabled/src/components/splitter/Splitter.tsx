import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useCallback, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { finite } from "../../utils/finite";
import { t, useWords } from "../../utils/locale";

export type SplitterSlot = "base" | "panel" | "handle";

export interface SplitterPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Starting size in percent. Panels without one share what is left. */
  defaultSize?: number;
  /** Smallest size in percent (default 10). */
  min?: number;
  /** Largest size in percent (default 90). */
  max?: number;
}

export interface SplitterProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** `horizontal` (default) puts panels side by side, `vertical` stacks them. */
  orientation?: "horizontal" | "vertical";
  /** Sizes in percent, controlled. */
  sizes?: number[];
  /** Called while dragging and on keyboard resize. */
  onSizesChange?: (sizes: number[]) => void;
  /** Called once a drag ends. */
  onResizeEnd?: (sizes: number[]) => void;
  disabled?: boolean;
  classNames?: Partial<Record<SplitterSlot, string>>;
  styles?: Partial<Record<SplitterSlot, React.CSSProperties>>;
  children: React.ReactNode;
}

/** One pane of a Splitter. */
export const SplitterPanel = forwardRef<HTMLDivElement, SplitterPanelProps>(
  ({ defaultSize, min, max, ...props }, ref) => <div ref={ref} {...props} />,
);
SplitterPanel.displayName = "SplitterPanel";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Panels with draggable dividers between them. Each divider is a focusable
 * separator: arrow keys move it by 1% (10% with Shift), Home/End go to the limits.
 */
const Splitter = forwardRef<HTMLDivElement, SplitterProps>(
  (
    {
      orientation = "horizontal",
      sizes: sizesProp,
      onSizesChange,
      onResizeEnd,
      disabled = false,
      className,
      classNames,
      styles,
      children,
      ...props
    },
    ref,
  ) => {
    useWords();
    const panels = React.Children.toArray(children).filter(
      React.isValidElement,
    ) as React.ReactElement<SplitterPanelProps>[];
    const limits = panels.map((p) => ({
      min: finite(p.props.min, 10),
      max: finite(p.props.max, 90),
    }));
    const [own, setOwn] = useState<number[] | null>(null);
    const initial = () => {
      const given = panels.map((p) =>
        Number.isNaN(p.props.defaultSize) ? undefined : p.props.defaultSize,
      );
      const used = given.reduce<number>((a, b) => a + (b ?? 0), 0);
      const free = given.filter((g) => g === undefined).length;
      return given.map((g) => g ?? (free ? (100 - used) / free : 0));
    };
    // panels can come and go: then the sizes start over
    const base = sizesProp ?? (own?.length === panels.length ? own : initial());
    const sizes = panels.map((_, i) => Math.max(0, finite(base[i], 100 / panels.length)));
    const latest = useRef(sizes);
    latest.current = sizes;
    const root = useRef<HTMLDivElement | null>(null);
    const vertical = orientation === "vertical";
    const [dragging, setDragging] = useState<number | null>(null);

    const update = useCallback(
      (next: number[]) => {
        latest.current = next;
        if (sizesProp === undefined) setOwn(next);
        onSizesChange?.(next);
      },
      [sizesProp, onSizesChange],
    );

    // move the divider between panel i and i+1 so panel i becomes `size`
    const resize = (i: number, size: number) => {
      const s = [...latest.current];
      const pair = s[i] + s[i + 1];
      const lo = Math.max(limits[i].min, pair - limits[i + 1].max);
      const hi = Math.min(limits[i].max, pair - limits[i + 1].min);
      const a = clamp(size, lo, hi);
      s[i] = a;
      s[i + 1] = pair - a;
      update(s);
    };

    const startDrag = (i: number) => (e: React.PointerEvent) => {
      if (disabled || !root.current) return;
      e.preventDefault();
      const box = root.current.getBoundingClientRect();
      const total = vertical ? box.height : box.width;
      const before = latest.current.slice(0, i).reduce((a, b) => a + b, 0);
      const origin = vertical ? box.top : box.left;
      const rtl = !vertical && getComputedStyle(root.current).direction === "rtl";
      setDragging(i);
      const move = (ev: PointerEvent) => {
        let pos = ((vertical ? ev.clientY : ev.clientX) - origin) / total;
        if (rtl) pos = 1 - pos;
        resize(i, pos * 100 - before);
      };
      const up = () => {
        setDragging(null);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        onResizeEnd?.(latest.current);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    };

    const onKey = (i: number) => (e: React.KeyboardEvent) => {
      if (disabled) return;
      const step = e.shiftKey ? 10 : 1;
      const back = vertical ? "ArrowUp" : "ArrowLeft";
      const fwd = vertical ? "ArrowDown" : "ArrowRight";
      const s = latest.current[i];
      let next: number | null = null;
      if (e.key === back) next = s - step;
      else if (e.key === fwd) next = s + step;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = 100;
      if (next === null) return;
      e.preventDefault();
      resize(i, next);
      onResizeEnd?.(latest.current);
    };

    return (
      <div
        ref={(el) => {
          root.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        data-orientation={orientation}
        className={merge(
          cx(
            "sb flex size-full min-h-0 min-w-0",
            vertical ? "flex-col" : "flex-row",
            dragging !== null && (vertical ? "cursor-row-resize" : "cursor-col-resize"),
            dragging !== null && "select-none",
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {panels.map((panel, i) => {
          const {
            defaultSize: _d,
            min: _mi,
            max: _ma,
            className: pc,
            style,
            ...rest
          } = panel.props;
          return (
            <React.Fragment key={panel.key ?? i}>
              <div
                {...rest}
                className={merge(cx("min-h-0 min-w-0 overflow-auto", pc), classNames?.panel)}
                style={{ flexBasis: 0, flexGrow: sizes[i], ...style, ...styles?.panel }}
              />
              {i < panels.length - 1 && (
                // a focusable separator is a widget (WAI-ARIA window splitter)
                // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
                <div
                  role="separator"
                  tabIndex={disabled ? undefined : 0}
                  aria-orientation={vertical ? "horizontal" : "vertical"}
                  aria-valuenow={Math.round(sizes[i])}
                  // else VoiceOver counts from min to max: 26% for a panel at 31
                  aria-valuetext={`${Math.round(sizes[i])}%`}
                  aria-valuemin={limits[i].min}
                  aria-valuemax={limits[i].max}
                  aria-label={t("Resize panel {1}", i + 1)}
                  aria-disabled={disabled || undefined}
                  data-dragging={dragging === i || undefined}
                  onPointerDown={startDrag(i)}
                  onKeyDown={onKey(i)}
                  className={merge(
                    cx(
                      "sb-splitter-handle group relative shrink-0 touch-none bg-divider outline-none",
                      vertical ? "h-px w-full" : "h-full w-px",
                      disabled
                        ? "cursor-default"
                        : vertical
                          ? "cursor-row-resize"
                          : "cursor-col-resize",
                    ),
                    classNames?.handle,
                  )}
                  style={styles?.handle}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  },
);
Splitter.displayName = "Splitter";
export default Splitter;
