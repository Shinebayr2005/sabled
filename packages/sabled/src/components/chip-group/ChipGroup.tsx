import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import type { SbColor, SbSize } from "../../utils/props";

export interface ChipOption {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

type Base = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "color">;
interface Common extends Base {
  classNames?: Partial<Record<"base" | "item", string>>;
  styles?: Partial<Record<"base" | "item", React.CSSProperties>>;

  options: (string | ChipOption)[];
  color?: SbColor;
  size?: SbSize;
  variant?: "flat" | "outlined";
  disabled?: boolean;
  /** Show a check mark in selected chips. Default true. */
  checkmark?: boolean;
}
export interface ChipGroupSingleProps extends Common {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
}
export interface ChipGroupMultipleProps extends Common {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}
export type ChipGroupProps = ChipGroupSingleProps | ChipGroupMultipleProps;

const sizes: Record<SbSize, string> = {
  sm: "h-7 gap-1 px-2.5 text-xs",
  md: "h-8 gap-1.5 px-3 text-sm",
  lg: "h-10 gap-2 px-4 text-sm",
};
const on: Record<SbColor, string> = {
  default:
    "aria-pressed:bg-default-800 aria-pressed:text-default-50 aria-pressed:border-default-800",
  primary:
    "aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:border-primary",
  secondary:
    "aria-pressed:bg-secondary aria-pressed:text-secondary-foreground aria-pressed:border-secondary",
  success:
    "aria-pressed:bg-success aria-pressed:text-success-foreground aria-pressed:border-success",
  warning:
    "aria-pressed:bg-warning aria-pressed:text-warning-foreground aria-pressed:border-warning",
  danger: "aria-pressed:bg-danger aria-pressed:text-danger-foreground aria-pressed:border-danger",
};
const idle = {
  flat: "border-transparent bg-default-100 text-default-700 hover:bg-default-200",
  outlined: "border-default-200 bg-transparent text-default-700 hover:bg-default-100",
};

/** Filter chips: pick one (`multiple={false}`) or several tags from a set. */
const ChipGroup = forwardRef<HTMLDivElement, ChipGroupProps>((props, ref) => {
  const {
    classNames,
    styles,
    options,
    multiple = false,
    value,
    defaultValue,
    onValueChange,
    color = "primary",
    size = "md",
    variant = "flat",
    disabled = false,
    checkmark = true,
    className,
    ...rest
  } = props as ChipGroupSingleProps & { multiple?: boolean };
  const items = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const [current, setCurrent] = useControllable<string | string[] | null>(
    value as string | string[] | null | undefined,
    (defaultValue ?? (multiple ? [] : null)) as string | string[] | null,
    onValueChange as (v: string | string[] | null) => void,
  );
  const list = Array.isArray(current) ? current : current == null ? [] : [current];
  const toggle = (v: string) => {
    if (multiple) setCurrent(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
    else setCurrent(list[0] === v ? null : v);
  };
  return (
    <div
      ref={ref}
      role="group"
      className={merge("sb flex flex-wrap gap-2", className, classNames?.base)}
      {...rest}
      style={styles?.base ? { ...rest.style, ...styles?.base } : rest.style}
    >
      {items.map((it) => {
        const pressed = list.includes(it.value);
        return (
          <button
            key={it.value}
            type="button"
            aria-pressed={pressed}
            disabled={disabled || it.disabled}
            onClick={() => toggle(it.value)}
            className={merge(
              cx(
                "sb sb-press inline-flex items-center rounded-full border font-medium transition-[background-color,color,border-color,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50",
                sizes[size],
                idle[variant],
                on[color],
              ),
              classNames?.item,
            )}
            style={styles?.item}
          >
            {checkmark && pressed ? <Icon name="check" size={14} strokeWidth={2.5} /> : it.icon}
            {it.label}
          </button>
        );
      })}
    </div>
  );
});
ChipGroup.displayName = "ChipGroup";
export default ChipGroup;
