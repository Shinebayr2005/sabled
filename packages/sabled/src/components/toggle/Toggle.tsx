import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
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
} from "./toggleStyles";

export interface ToggleProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange" | "color"
> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  variant?: ToggleVariant;
  color?: SbColor;
  size?: SbSize;
  /** Square button for a single icon (give it an `aria-label`). */
  iconOnly?: boolean;
}

/** A button that stays pressed, such as Bold in a text toolbar (`aria-pressed`). */
const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(
  (
    {
      pressed,
      defaultPressed = false,
      onPressedChange,
      variant = "flat",
      color = "default",
      size = "md",
      iconOnly = false,
      className,
      onClick,
      type = "button",
      ...props
    },
    ref,
  ) => {
    const [on, setOn] = useControllable(pressed, defaultPressed, onPressedChange);
    return (
      <button
        ref={ref}
        type={type}
        aria-pressed={on}
        data-pressed={on || undefined}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) setOn(!on);
        }}
        className={merge(
          cx(
            toggleBase,
            toggleSize[size],
            !iconOnly && togglePad[size],
            toggleVariant[variant],
            togglePressed[color],
          ),
          className,
        )}
        {...props}
      />
    );
  },
);
Toggle.displayName = "Toggle";
export default Toggle;
