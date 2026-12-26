import "../../styles/base.css";
import "./styles.css";
import React, { createContext, forwardRef, useContext, useImperativeHandle, useRef } from "react";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import type { SbColor, SbSize } from "../../utils/props";
import {
  toggleBase,
  togglePad,
  togglePressed,
  toggleSize,
  toggleVariant,
  type ToggleVariant,
} from "../toggle/toggleStyles";

interface Ctx {
  isOn: (v: string) => boolean;
  toggle: (v: string) => void;
  variant: ToggleVariant;
  color: SbColor;
  size: SbSize;
  disabled: boolean;
  attached: boolean;
}
const GroupContext = createContext<Ctx | null>(null);

type Base = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "color">;
interface Common extends Base {
  variant?: ToggleVariant;
  color?: SbColor;
  size?: SbSize;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
  /** Join the items into one bar (shared border, no gaps). Default true. */
  attached?: boolean;
}
export interface ToggleGroupSingleProps extends Common {
  type?: "single";
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** In single mode, refuse to un-press the last pressed item. */
  required?: boolean;
}
export interface ToggleGroupMultipleProps extends Common {
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}
export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps;

/**
 * A row of toggle buttons: one pressed at a time (`type="single"`, like text
 * alignment) or any number (`type="multiple"`, like bold/italic). Arrow keys
 * move between items.
 */
const ToggleGroup = forwardRef<HTMLDivElement, ToggleGroupProps>((props, ref) => {
  const {
    type = "single",
    value,
    defaultValue,
    onValueChange,
    variant = "outlined",
    color = "default",
    size = "md",
    disabled = false,
    orientation = "horizontal",
    attached = true,
    className,
    onKeyDown,
    children,
    ...rest
  } = props as Omit<ToggleGroupSingleProps, "type"> & { type?: "single" | "multiple" };
  const required = (props as ToggleGroupSingleProps).required;
  delete (rest as Record<string, unknown>).required;
  const multiple = type === "multiple";
  const [current, setCurrent] = useControllable<string | string[] | null>(
    value as string | string[] | null | undefined,
    (defaultValue ?? (multiple ? [] : null)) as string | string[] | null,
    onValueChange as (v: string | string[] | null) => void,
  );
  const list = Array.isArray(current) ? current : current == null ? [] : [current];
  const root = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current!, []);

  const ctx: Ctx = {
    isOn: (v) => list.includes(v),
    toggle: (v) => {
      if (multiple) setCurrent(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
      else if (list[0] === v) {
        if (!required) setCurrent(null);
      } else setCurrent(v);
    },
    variant,
    color,
    size,
    disabled,
    attached,
  };

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const horizontal = orientation === "horizontal";
    const rtl = horizontal && getComputedStyle(e.currentTarget).direction === "rtl";
    const next = horizontal ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
    const prev = horizontal ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
    if (![next, prev, "Home", "End"].includes(e.key)) return;
    const items = [
      ...(root.current?.querySelectorAll<HTMLButtonElement>("[data-toggle-item]:not(:disabled)") ??
        []),
    ];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    let to = -1;
    if (next === e.key) to = (i + 1) % items.length;
    else if (prev === e.key) to = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = items.length - 1;
    if (to < 0) return;
    e.preventDefault();
    items[to].focus();
  };

  return (
    <GroupContext.Provider value={ctx}>
      {/* Focus sits on the items; the group only routes arrow keys between them. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={root}
        role="group"
        onKeyDown={onKey}
        className={merge(
          cx(
            "sb sb-toggle-group inline-flex",
            orientation === "vertical" && "flex-col",
            !attached && "gap-1",
            attached && "sb-toggle-group-attached",
          ),
          className,
        )}
        data-orientation={orientation}
        {...rest}
      >
        {children}
      </div>
    </GroupContext.Provider>
  );
});
ToggleGroup.displayName = "ToggleGroup";

export interface ToggleGroupItemProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "value"
> {
  value: string;
  /** Square button for a single icon (give it an `aria-label`). */
  iconOnly?: boolean;
}

export const ToggleGroupItem = forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  ({ value, iconOnly = false, disabled, className, onClick, ...props }, ref) => {
    const g = useContext(GroupContext);
    if (!g) throw new Error("ToggleGroupItem must be used inside ToggleGroup");
    const on = g.isOn(value);
    return (
      <button
        ref={ref}
        type="button"
        data-toggle-item=""
        aria-pressed={on}
        data-pressed={on || undefined}
        disabled={g.disabled || disabled}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) g.toggle(value);
        }}
        className={merge(
          cx(
            toggleBase,
            toggleSize[g.size],
            !iconOnly && togglePad[g.size],
            toggleVariant[g.variant],
            togglePressed[g.color],
            g.attached && "[--sb-press:1] focus-visible:z-10",
          ),
          className,
        )}
        {...props}
      />
    );
  },
);
ToggleGroupItem.displayName = "ToggleGroupItem";

export default ToggleGroup;
