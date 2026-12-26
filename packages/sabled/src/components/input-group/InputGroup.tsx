import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import type { SbSize } from "../../utils/props";

export interface InputGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: SbSize;
}

/**
 * Joins fields, addons and buttons into one bar: inner corners go square
 * and borders overlap. Put labelless Inputs, Selects, Buttons and
 * InputAddons inside.
 */
const InputGroup = forwardRef<HTMLDivElement, InputGroupProps>(
  ({ className, size = "md", role = "group", ...props }, ref) => (
    <div
      ref={ref}
      role={role}
      data-size={size}
      className={merge("sb sb-input-group flex w-full items-stretch", className)}
      {...props}
    />
  ),
);
InputGroup.displayName = "InputGroup";

export interface InputAddonProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: SbSize;
}

const addonSize: Record<SbSize, string> = {
  sm: "min-h-8 px-2.5 text-sm",
  md: "min-h-10 px-3 text-sm",
  lg: "min-h-12 px-4 text-base",
};

/** Static text or an icon at either end of an InputGroup, e.g. "https://" or "kg". */
export const InputAddon = forwardRef<HTMLSpanElement, InputAddonProps>(
  ({ className, size = "md", ...props }, ref) => (
    <span
      ref={ref}
      className={merge(
        cx(
          "sb sb-input-addon inline-flex shrink-0 items-center rounded-md border-2 border-default-200 bg-default-100 whitespace-nowrap text-default-600",
          addonSize[size],
        ),
        className,
      )}
      {...props}
    />
  ),
);
InputAddon.displayName = "InputAddon";

export default InputGroup;
