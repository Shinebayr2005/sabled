import "../../styles/base.css";
import "../../styles/motion.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useClipboard } from "../../hooks/useClipboard";
import type { SbSize } from "../../utils/props";
import { t, useWords } from "../../utils/locale";

export interface CopyButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "value" | "children" | "onCopy"
> {
  classNames?: Partial<Record<"base", string>>;
  styles?: Partial<Record<"base", React.CSSProperties>>;

  /** Text to copy, or a function that returns it at click time. */
  value: string | (() => string);
  size?: SbSize;
  variant?: "ghost" | "flat" | "outlined";
  /** Show "Copy" / "Copied" next to the icon. */
  showLabel?: boolean;
  label?: string;
  copiedLabel?: string;
  /** How long the check mark stays, in ms. Default 1500. */
  timeout?: number;
  onCopy?: (value: string) => void;
  /** Custom content; receives whether the copy just happened. */
  children?: (state: { copied: boolean }) => React.ReactNode;
}

const sizes: Record<SbSize, [string, string, number]> = {
  sm: ["size-7", "h-7 px-2 gap-1 text-xs", 14],
  md: ["size-8", "h-8 px-2.5 gap-1.5 text-sm", 16],
  lg: ["size-10", "h-10 px-3 gap-2 text-sm", 18],
};
const variants = {
  ghost: "hover:bg-default-100",
  flat: "bg-default-100 hover:bg-default-200",
  outlined: "border border-default-200 hover:bg-default-100",
};

/** Copies a value to the clipboard and confirms with a check mark (announced to screen readers). */
const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(
  (
    {
      classNames,
      styles,
      value,
      size = "md",
      variant = "ghost",
      showLabel = false,
      label = t("Copy"),
      copiedLabel = t("Copied"),
      timeout = 1500,
      onCopy,
      className,
      onClick,
      children,
      type = "button",
      ...props
    },
    ref,
  ) => {
    useWords();
    const { copy, copied } = useClipboard({ timeout });
    const [box, padded, icon] = sizes[size];
    return (
      <button
        ref={ref}
        type={type}
        aria-label={showLabel || children ? undefined : copied ? copiedLabel : label}
        onClick={async (e) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          const text = typeof value === "function" ? value() : value;
          await copy(text);
          onCopy?.(text);
        }}
        className={merge(
          cx(
            "sb-press sb inline-flex shrink-0 items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50",
            showLabel || children ? padded : box,
            variants[variant],
            copied ? "text-success-600" : "text-default-600 hover:text-foreground",
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {children ? (
          children({ copied })
        ) : (
          <>
            {/* the check pops in when the copy lands */}
            <span key={String(copied)} className={cx("inline-flex", copied && "sb-pop")}>
              <Icon name={copied ? "check" : "copy"} size={icon} />
            </span>
            {showLabel && <span>{copied ? copiedLabel : label}</span>}
          </>
        )}
        {!showLabel && !children && (
          <span role="status" className="sr-only">
            {copied ? copiedLabel : ""}
          </span>
        )}
      </button>
    );
  },
);
CopyButton.displayName = "CopyButton";
export default CopyButton;
