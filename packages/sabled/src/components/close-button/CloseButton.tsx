import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import type { SbSize } from "../../utils/props";
import { t, useWords } from "../../utils/locale";

export interface CloseButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: SbSize;
  /** Accessible name. Default "Close". */
  "aria-label"?: string;
}

const sizes: Record<SbSize, [string, number]> = {
  sm: ["size-6", 14],
  md: ["size-8", 16],
  lg: ["size-10", 20],
};

/** The × button for dialogs, drawers, tags and banners. */
const CloseButton = forwardRef<HTMLButtonElement, CloseButtonProps>(
  ({ size = "md", className, type = "button", children, ...props }, ref) => {
    useWords();
    return (
      <button
        ref={ref}
        type={type}
        aria-label={props["aria-label"] ?? t("Close")}
        className={merge(
          cx(
            "sb-press sb-press-sm sb inline-flex shrink-0 items-center justify-center rounded-md text-default-500 transition-colors hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:bg-default-200 disabled:pointer-events-none disabled:opacity-50",
            sizes[size][0],
          ),
          className,
        )}
        {...props}
      >
        {children ?? <Icon name="close" size={sizes[size][1]} />}
      </button>
    );
  },
);
CloseButton.displayName = "CloseButton";
export default CloseButton;
