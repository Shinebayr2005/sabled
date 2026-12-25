import { describedBy } from "../../utils/describedBy";
import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId, useState } from "react";
import { cx } from "../../utils/cx";
import type { SbColor, SbSize } from "../../utils/props";

export type SwitchColor = SbColor;
export type SwitchSize = SbSize;

/** Inner parts of Switch that `classNames` can style. */
export type SwitchSlot = "base" | "track" | "thumb" | "label" | "description";

export interface SwitchProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size" | "type" | "color" | "children"
> {
  /** The label, clickable like the switch itself. */
  children?: React.ReactNode;
  /** Smaller text under the label. */
  description?: React.ReactNode;
  /** Controlled on/off state. `checked` works too. */
  checked?: boolean;
  /** Initial state when uncontrolled. `defaultChecked` works too. */
  defaultChecked?: boolean;
  /** Called with the new state (simpler than onChange's event). */
  onValueChange?: (selected: boolean) => void;
  color?: SwitchColor;
  size?: SwitchSize;
  disabled?: boolean;
  /** Shows a spinner in the thumb and ignores clicks, e.g. while saving. */
  loading?: boolean;
  /** Content inside the thumb; a function gets the current state. */
  thumbIcon?: React.ReactNode | ((selected: boolean) => React.ReactNode);
  /** Shown in the track when on (icon or short text). */
  startContent?: React.ReactNode;
  /** Shown in the track when off. */
  endContent?: React.ReactNode;
  /** Extra classes for inner parts (`className` styles the outer label). */
  classNames?: Partial<Record<SwitchSlot, string>>;
  styles?: Partial<Record<SwitchSlot, React.CSSProperties>>;
}

// min-width: a track with text in it grows to fit the text
const track: Record<SwitchSize, string> = {
  sm: "h-5 min-w-9",
  md: "h-6 min-w-11",
  lg: "h-7 min-w-[3.25rem]",
};
const thumb: Record<SwitchSize, string> = {
  sm: "size-4 text-[0.625rem]",
  md: "size-5 text-tiny",
  lg: "size-6 text-small",
};
// the thumb slides with inset-inline-start, so it works for any track width (and RTL)
const thumbOn: Record<SwitchSize, string> = {
  sm: "start-[calc(100%-1.125rem)]",
  md: "start-[calc(100%-1.375rem)]",
  lg: "start-[calc(100%-1.625rem)]",
};
// track text keeps clear of the thumb
const padOn: Record<SwitchSize, string> = {
  sm: "ps-1.5 pe-[1.375rem]",
  md: "ps-2 pe-[1.625rem]",
  lg: "ps-2.5 pe-[1.875rem]",
};
const padOff: Record<SwitchSize, string> = {
  sm: "ps-[1.375rem] pe-1.5",
  md: "ps-[1.625rem] pe-2",
  lg: "ps-[1.875rem] pe-2.5",
};
const on: Record<SwitchColor, string> = {
  // mid grey in both themes, so the white thumb stays visible
  default: "bg-default-500 text-default-50",
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  danger: "bg-danger text-danger-foreground",
};
// The thumb is white, except on primary and secondary, whose foreground a
// theme can make dark (the mono preset's near-white dark-mode fill takes
// black text): there it takes that foreground so it never vanishes into the
// track. Both are white in the default theme.
const thumbFill: Record<SwitchColor, string> = {
  default: "bg-[#fff]",
  primary: "bg-primary-foreground",
  secondary: "bg-secondary-foreground",
  success: "bg-[#fff]",
  warning: "bg-[#fff]",
  danger: "bg-[#fff]",
};
// What's drawn on the thumb (icon, spinner)
// takes the track colour when on and a fixed dark grey when off: a theme
// token such as default-700 turns light in dark mode and vanished.
const thumbInk: Record<SwitchColor, string> = {
  default: "text-[#52525b]",
  primary: "text-primary",
  secondary: "text-secondary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};
const label: Record<SwitchSize, string> = {
  sm: "text-small leading-5",
  md: "text-small leading-6",
  lg: "text-medium leading-7",
};

/** Turn a setting on or off right away, like a light switch. */
const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      children,
      description,
      checked: isSelected,
      checked,
      defaultChecked: defaultSelected,
      defaultChecked,
      onValueChange,
      onChange,
      color = "primary",
      size = "md",
      disabled: isDisabled = false,
      disabled,
      loading: isLoading = false,
      thumbIcon,
      startContent,
      endContent,
      className,
      classNames,
      styles,
      id,
      ...props
    },
    ref,
  ) => {
    const [inner, setInner] = useState(Boolean(defaultSelected ?? defaultChecked));
    const controlled = isSelected ?? checked;
    const selected = controlled ?? inner;
    const off = isDisabled || disabled || false;
    const autoId = useId();
    const descId = description ? `${id ?? autoId}-desc` : undefined;
    const icon = typeof thumbIcon === "function" ? thumbIcon(selected) : thumbIcon;
    const hasContent = startContent != null || endContent != null;

    return (
      <label
        className={cx(
          "sb group inline-flex max-w-full items-start gap-2.5",
          off ? "cursor-not-allowed opacity-50" : isLoading ? "cursor-wait" : "cursor-pointer",
          className,
          classNames?.base,
        )}
        style={styles?.base}
      >
        <input
          ref={ref}
          id={id}
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={selected}
          disabled={off}
          aria-busy={isLoading || undefined}
          onChange={(e) => {
            if (isLoading) return;
            if (controlled === undefined) setInner(e.target.checked);
            onChange?.(e);
            onValueChange?.(e.target.checked);
          }}
          {...props}
          aria-describedby={describedBy(props["aria-describedby"], descId)}
        />
        <span
          aria-hidden
          className={cx(
            "relative inline-flex shrink-0 items-center rounded-full transition-colors duration-200",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
            track[size],
            selected ? on[color] : "bg-default-300 text-default-600",
            classNames?.track,
          )}
          style={styles?.track}
        >
          {hasContent && (
            // both texts share one grid cell, so the track is as wide as the longer one
            // and keeps its width when it flips
            <span
              className={cx(
                "grid whitespace-nowrap text-tiny font-medium leading-none transition-[padding] duration-200",
                selected ? padOn[size] : padOff[size],
              )}
            >
              <span
                className={cx(
                  "col-start-1 row-start-1 justify-self-start transition-opacity duration-200",
                  selected ? "opacity-100" : "opacity-0",
                )}
              >
                {startContent}
              </span>
              <span
                className={cx(
                  "col-start-1 row-start-1 justify-self-end transition-opacity duration-200",
                  selected ? "opacity-0" : "opacity-100",
                )}
              >
                {endContent}
              </span>
            </span>
          )}
          <span
            className={cx(
              "absolute top-0.5 flex items-center justify-center rounded-full shadow-sm transition-[inset-inline-start,color,scale] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none",
              // pressing stretches the thumb toward where it will travel, like a slide-to-confirm
              !off &&
                !isLoading &&
                "group-active:scale-x-[1.22] motion-reduce:group-active:scale-x-100",
              selected
                ? "origin-[100%_50%] rtl:origin-[0%_50%]"
                : "origin-[0%_50%] rtl:origin-[100%_50%]",
              thumb[size],
              selected
                ? cx(thumbOn[size], thumbFill[color], thumbInk[color])
                : "start-0.5 bg-[#fff] text-[#71717a]",
              classNames?.thumb,
            )}
            style={styles?.thumb}
          >
            {isLoading ? (
              // a thin ring in the thumb, like antd's loading switch
              <span className="block size-[62%] animate-spin rounded-full border-[1.5px] border-x-current border-b-current border-t-transparent" />
            ) : (
              icon
            )}
          </span>
        </span>
        {(children || description) && (
          <span className="flex min-w-0 flex-col">
            {children && (
              <span
                className={cx(
                  "font-medium text-foreground",
                  label[size],

                  classNames?.label,
                )}
                style={styles?.label}
              >
                {children}
              </span>
            )}
            {description && (
              <span
                aria-hidden
                id={descId}
                className={cx("text-tiny text-default-500", classNames?.description)}
                style={styles?.description}
              >
                {description}
              </span>
            )}
          </span>
        )}
      </label>
    );
  },
);

Switch.displayName = "Switch";

export default Switch;
