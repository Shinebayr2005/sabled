import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { ButtonGroupContext } from "./context";
import type { ButtonColor, ButtonRadius, ButtonSize, ButtonVariant } from "./Button";

export interface ButtonGroupProps {
  children: React.ReactNode;
  /** Defaults for every Button inside; a Button's own prop still wins. */
  variant?: ButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  radius?: ButtonRadius;
  disabled?: boolean;
  /** Join the buttons into one bar. With `false` they keep a small gap. */
  attached?: boolean;
  orientation?: "horizontal" | "vertical";
  /** Names the group for screen readers, e.g. "Text alignment". */
  "aria-label"?: string;
  className?: string;
}

const attached = {
  horizontal: "[&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none",
  vertical: "[&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none",
};
// bordered buttons overlap by their border so lines don't double up
const overlap = {
  horizontal: "[&>*:not(:first-child)]:-ms-[2px]",
  vertical: "[&>*:not(:first-child)]:-mt-[2px]",
};

/** Buttons that belong together, sharing variant, color and size, optionally joined. */
const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  {
    children,
    variant,
    color,
    size,
    radius,
    disabled: isDisabled,
    attached: isAttached = true,
    orientation = "horizontal",
    "aria-label": ariaLabel,
    className,
  },
  ref,
) {
  return (
    <ButtonGroupContext.Provider value={{ variant, color, size, radius, isDisabled }}>
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel}
        className={merge(
          cx(
            "sb inline-flex",
            orientation === "vertical" ? "flex-col" : "flex-row",
            "[&>*]:relative [&>*:focus-visible]:z-10 [&>*:hover]:z-[1]",
            isAttached ? attached[orientation] : "gap-2",
            isAttached &&
              (variant === "outlined" || variant === "dashed" || variant === "faded") &&
              overlap[orientation],
          ),
          className,
        )}
      >
        {children}
      </div>
    </ButtonGroupContext.Provider>
  );
});

ButtonGroup.displayName = "ButtonGroup";

export default ButtonGroup;
