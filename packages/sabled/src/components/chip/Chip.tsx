import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx } from "../../utils/cx";
import type { SbColor, SbSize } from "../../utils/props";
import { renamed, renamedValue } from "../../utils/deprecate";
import { OUTLINED_RENAMES } from "../../utils/renames";

export type ChipVariant = "solid" | "flat" | "outlined" | "dot";
/** Old ChipVariant values, accepted until 1.0. */
type LegacyChipVariant = "bordered";
export type ChipColor = SbColor;
export type ChipSize = SbSize;
export type ChipRadius = "none" | "sm" | "md" | "lg" | "full";

/** Inner parts of Chip that `classNames` can style. */
export type ChipSlot = "base" | "content" | "dot" | "closeButton";

export interface ChipProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> {
  children?: React.ReactNode;
  variant?: ChipVariant | LegacyChipVariant;
  color?: ChipColor;
  size?: ChipSize;
  radius?: ChipRadius;
  /** Shown before the text, e.g. an icon. */
  startContent?: React.ReactNode;
  /** Shown after the text (before the close button). */
  endContent?: React.ReactNode;
  /** An Avatar (or image) at the start, sized to the chip. */
  avatar?: React.ReactNode;
  /** Shows a close button that calls this. */
  onClose?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Accessible name of the close button. */
  closeLabel?: string;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  /** Extra classes for inner parts (`className` styles the chip itself). */
  classNames?: Partial<Record<ChipSlot, string>>;
}

const sizeClass: Record<ChipSize, string> = {
  sm: "h-6 gap-1 px-2 text-tiny",
  md: "h-7 gap-1.5 px-2.5 text-small",
  lg: "h-8 gap-1.5 px-3 text-medium",
};

const avatarSize: Record<ChipSize, string> = {
  sm: "[&>*]:size-4 -ml-1",
  md: "[&>*]:size-5 -ml-1.5",
  lg: "[&>*]:size-6 -ml-2",
};

const radiusClass: Record<ChipRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

const variantClass: Record<Exclude<ChipVariant, "dot">, Record<ChipColor, string>> = {
  solid: {
    default: "bg-default-600 text-default-50",
    primary: "bg-primary text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    success: "bg-success text-success-foreground",
    warning: "bg-warning text-warning-foreground",
    danger: "bg-danger text-danger-foreground",
  },
  flat: {
    default: "bg-default-100 text-default-700",
    primary: "bg-primary-100 text-primary-700",
    secondary: "bg-secondary-100 text-secondary-700",
    success: "bg-success-100 text-success-700",
    warning: "bg-warning-100 text-warning-700",
    danger: "bg-danger-100 text-danger-700",
  },
  outlined: {
    default: "border-2 border-default-300 text-default-700",
    primary: "border-2 border-primary text-primary-700",
    secondary: "border-2 border-secondary text-secondary-700",
    success: "border-2 border-success text-success-700",
    warning: "border-2 border-warning text-warning-700",
    danger: "border-2 border-danger text-danger-700",
  },
};

const dotClass: Record<ChipColor, string> = {
  default: "bg-default-500",
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

const CloseIcon = () => (
  <svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" aria-hidden>
    <path d="M4.5 4.5l7 7m0-7l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/** A compact label for a tag, filter, status or person, optionally removable. */
const Chip = forwardRef<HTMLSpanElement, ChipProps>(
  (
    {
      children,
      variant: rawVariant = "flat",
      color = "default",
      size = "md",
      radius = "full",
      startContent,
      endContent,
      avatar,
      onClose,
      closeLabel = "Remove",
      disabled: rawIsDisabled = false,
      isDisabled: legacyIsDisabled,
      className,
      classNames,
      ...props
    },
    ref,
  ) => {
    const variant = renamedValue<ChipVariant, LegacyChipVariant>(
      "Chip",
      "variant",
      rawVariant,
      OUTLINED_RENAMES,
    );
    const isDisabled = renamed("Chip", "isDisabled", "disabled", legacyIsDisabled, rawIsDisabled);
    return (
      <span
        ref={ref}
        aria-disabled={isDisabled || undefined}
        className={cx(
          "sb inline-flex max-w-full shrink-0 items-center whitespace-nowrap font-medium",
          sizeClass[size],
          radiusClass[radius],
          variant === "dot"
            ? "border-2 border-default-200 text-foreground"
            : variantClass[variant][color],
          isDisabled && "pointer-events-none opacity-50",
          className,
          classNames?.base,
        )}
        {...props}
      >
        {avatar && <span className={cx("flex shrink-0", avatarSize[size])}>{avatar}</span>}
        {variant === "dot" && (
          <span
            aria-hidden
            className={cx("size-2 shrink-0 rounded-full", dotClass[color], classNames?.dot)}
          />
        )}
        {startContent}
        <span className={cx("truncate", classNames?.content)}>{children}</span>
        {endContent}
        {onClose && (
          <button
            type="button"
            aria-label={closeLabel}
            disabled={isDisabled}
            onClick={onClose}
            className={cx(
              "sb-press sb-press-sm -mr-1 inline-flex shrink-0 items-center justify-center rounded-full p-0.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-focus",
              classNames?.closeButton,
            )}
          >
            <CloseIcon />
          </button>
        )}
      </span>
    );
  },
);

Chip.displayName = "Chip";

export default Chip;
