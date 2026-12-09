import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId, useState } from "react";
import { cx } from "../../utils/cx";
import type { SbColor, SbSize } from "../../utils/props";
import { renamed } from "../../utils/deprecate";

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
  /** @deprecated Use `checked`. Removed in 1.0. */
  isSelected?: boolean;
  /** Initial state when uncontrolled. `defaultChecked` works too. */
  defaultChecked?: boolean;
  /** @deprecated Use `defaultChecked`. Removed in 1.0. */
  defaultSelected?: boolean;
  /** Called with the new state (simpler than onChange's event). */
  onValueChange?: (selected: boolean) => void;
  color?: SwitchColor;
  size?: SwitchSize;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  /** Shows a spinner in the thumb and ignores clicks, e.g. while saving. */
  loading?: boolean;
  /** @deprecated Use `loading`. Removed in 1.0. */
  isLoading?: boolean;
  /** Content inside the thumb; a function gets the current state. */
  thumbIcon?: React.ReactNode | ((selected: boolean) => React.ReactNode);
  /** Shown in the track when on (icon or short text). */
  startContent?: React.ReactNode;
  /** Shown in the track when off. */
  endContent?: React.ReactNode;
  /** Extra classes for inner parts (`className` styles the outer label). */
  classNames?: Partial<Record<SwitchSlot, string>>;
}

const track: Record<SwitchSize, string> = {
  sm: "h-5 w-9",
  md: "h-6 w-11",
  lg: "h-7 w-[3.25rem]",
};
const thumb: Record<SwitchSize, string> = {
  sm: "size-4 text-[0.625rem]",
  md: "size-5 text-tiny",
  lg: "size-6 text-small",
};
const thumbOn: Record<SwitchSize, string> = {
  sm: "translate-x-4",
  md: "translate-x-5",
  lg: "translate-x-6",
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
const label: Record<SwitchSize, string> = {
  sm: "text-small",
  md: "text-small",
  lg: "text-medium",
};

/** Turn a setting on or off right away, like a light switch. */
const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      children,
      description,
      checked: rawIsSelected,
      isSelected: legacyIsSelected,
      checked,
      defaultChecked: rawDefaultSelected,
      defaultSelected: legacyDefaultSelected,
      defaultChecked,
      onValueChange,
      onChange,
      color = "primary",
      size = "md",
      disabled: rawIsDisabled = false,
      isDisabled: legacyIsDisabled,
      disabled,
      loading: rawIsLoading = false,
      isLoading: legacyIsLoading,
      thumbIcon,
      startContent,
      endContent,
      className,
      classNames,
      id,
      ...props
    },
    ref,
  ) => {
    const isSelected = renamed("Switch", "isSelected", "checked", legacyIsSelected, rawIsSelected);
    const defaultSelected = renamed(
      "Switch",
      "defaultSelected",
      "defaultChecked",
      legacyDefaultSelected,
      rawDefaultSelected,
    );
    const isDisabled = renamed("Switch", "isDisabled", "disabled", legacyIsDisabled, rawIsDisabled);
    const isLoading = renamed("Switch", "isLoading", "loading", legacyIsLoading, rawIsLoading);
    const [inner, setInner] = useState(Boolean(defaultSelected ?? defaultChecked));
    const controlled = isSelected ?? checked;
    const selected = controlled ?? inner;
    const off = isDisabled || disabled || false;
    const autoId = useId();
    const descId = description ? `${id ?? autoId}-desc` : undefined;
    const icon = typeof thumbIcon === "function" ? thumbIcon(selected) : thumbIcon;

    return (
      <label
        className={cx(
          "sb group inline-flex max-w-fit items-start gap-2.5",
          off ? "cursor-not-allowed opacity-50" : isLoading ? "cursor-wait" : "cursor-pointer",
          className,
          classNames?.base,
        )}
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
          aria-describedby={descId}
          onChange={(e) => {
            if (isLoading) return;
            if (controlled === undefined) setInner(e.target.checked);
            onChange?.(e);
            onValueChange?.(e.target.checked);
          }}
          {...props}
        />
        <span
          aria-hidden
          className={cx(
            "relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors duration-200",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
            track[size],
            selected ? on[color] : "bg-default-300 text-default-600",
            classNames?.track,
          )}
        >
          {(startContent || endContent) && (
            <span
              className={cx(
                "absolute inset-y-0 flex items-center text-tiny font-medium",
                selected ? "left-1.5" : "right-1.5",
              )}
            >
              {selected ? startContent : endContent}
            </span>
          )}
          <span
            className={cx(
              // the thumb stays white in both themes, like a physical switch
              "relative flex items-center justify-center rounded-full bg-[#fff] text-default-700 shadow-sm transition-transform duration-200 motion-reduce:transition-none",
              thumb[size],
              selected && thumbOn[size],
              classNames?.thumb,
            )}
          >
            {isLoading ? (
              <span className="block size-[60%] animate-spin rounded-full border-2 border-x-current border-b-current border-t-transparent" />
            ) : (
              icon
            )}
          </span>
        </span>
        {(children || description) && (
          <span className="flex flex-col">
            {children && (
              <span
                className={cx(
                  "font-medium text-foreground",
                  label[size],
                  size === "lg" ? "leading-7" : size === "md" ? "leading-6" : "leading-5",
                  classNames?.label,
                )}
              >
                {children}
              </span>
            )}
            {description && (
              <span
                id={descId}
                className={cx("text-tiny text-default-500", classNames?.description)}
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
