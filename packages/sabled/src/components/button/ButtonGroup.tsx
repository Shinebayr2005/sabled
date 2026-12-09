import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx } from "../../utils/cx";
import { ButtonGroupContext } from "./context";
import type {
  ButtonColor,
  ButtonRadius,
  ButtonSize,
  ButtonVariant,
  LegacyButtonVariant,
} from "./Button";
import { renamed, renamedValue } from "../../utils/deprecate";
import { OUTLINED_RENAMES } from "../../utils/renames";

export interface ButtonGroupProps {
  children: React.ReactNode;
  /** Defaults for every Button inside; a Button's own prop still wins. */
  variant?: ButtonVariant | LegacyButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  radius?: ButtonRadius;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  /** Join the buttons into one bar. With `false` they keep a small gap. */
  attached?: boolean;
  /** @deprecated Use `attached`. Removed in 1.0. */
  isAttached?: boolean;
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
    variant: rawVariant,
    color,
    size,
    radius,
    disabled: rawIsDisabled,
    isDisabled: legacyIsDisabled,
    attached: rawIsAttached = true,
    isAttached: legacyIsAttached,
    orientation = "horizontal",
    "aria-label": ariaLabel,
    className,
  },
  ref,
) {
  const variant = renamedValue<ButtonVariant, LegacyButtonVariant>(
    "ButtonGroup",
    "variant",
    rawVariant,
    OUTLINED_RENAMES,
  );
  const isDisabled = renamed(
    "ButtonGroup",
    "isDisabled",
    "disabled",
    legacyIsDisabled,
    rawIsDisabled,
  );
  const isAttached = renamed(
    "ButtonGroup",
    "isAttached",
    "attached",
    legacyIsAttached,
    rawIsAttached,
  );
  return (
    <ButtonGroupContext.Provider value={{ variant, color, size, radius, isDisabled }}>
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel}
        className={cx(
          "sb inline-flex",
          orientation === "vertical" ? "flex-col" : "flex-row",
          // the focused button's ring sits above its neighbours
          "[&>*]:relative [&>*:focus-visible]:z-10 [&>*:hover]:z-[1]",
          isAttached ? attached[orientation] : "gap-2",
          isAttached && (variant === "outlined" || variant === "faded") && overlap[orientation],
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
