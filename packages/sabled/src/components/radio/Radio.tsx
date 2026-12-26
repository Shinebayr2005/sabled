import { merge } from "../../utils/cx";
import { describedBy } from "../../utils/describedBy";
import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId, useImperativeHandle, useRef } from "react";
import { useOptionalRadioGroup } from "./context";

export type RadioSize = "sm" | "md" | "lg";
export type RadioColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";
export type RadioVariant = "solid" | "outlined" | "light" | "ghost" | "flat";

/** Inner parts of Radio that `classNames` can style. */
export type RadioSlot = "base" | "control" | "dot" | "label" | "description";

interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<RadioSlot, string>>;
  styles?: Partial<Record<RadioSlot, React.CSSProperties>>;
  value: string;
  children?: React.ReactNode;
  size?: RadioSize;
  color?: RadioColor;
  variant?: RadioVariant;
  /** Drawn in place of the dot. It takes the color of the dot. */
  icon?: React.ReactNode;
  description?: string;
  disabled?: boolean;
  className?: string;
}

const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      value,
      children,
      size,
      color,
      variant,
      icon: iconOwn,
      description,
      disabled: isDisabled,
      className = "",
      classNames,
      styles,
      onChange,
      id,
      ...props
    },
    ref,
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const descriptionId = `${inputId}-description`;
    // Try to get context from RadioGroup
    const groupContext = useOptionalRadioGroup();

    // Use group context or fallback to individual props
    const finalSize = size || groupContext?.size || "md";
    const finalColor = color || groupContext?.color || "primary";
    const finalVariant = variant || groupContext?.variant || "solid";
    const icon = iconOwn ?? groupContext?.icon;
    const finalDisabled = isDisabled || groupContext?.disabled || false;
    const finalInvalid = groupContext?.isInvalid || false;

    // Determine if checked
    const isChecked = groupContext ? groupContext.value === value : props.checked || false;

    const getSizeClasses = () => {
      const sizeVariants = {
        sm: {
          radio: "w-4 h-4",
          dot: "w-1.5 h-1.5",
          text: "text-sm",
          container: "gap-2",
        },
        md: {
          radio: "w-5 h-5",
          dot: "w-2 h-2",
          text: "text-sm",
          container: "gap-2",
        },
        lg: {
          radio: "w-6 h-6",
          dot: "w-2.5 h-2.5",
          text: "text-base",
          container: "gap-2.5",
        },
      };

      return sizeVariants[finalSize];
    };

    const sizeClasses = getSizeClasses();
    const tone = finalInvalid ? "danger" : finalColor;
    const accent = tone === "default" ? "var(--color-default-700)" : "var(--color-" + tone + ")";
    // Event handlers
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!finalDisabled) {
        if (groupContext?.onChange) {
          groupContext.onChange(value);
        } else if (onChange) {
          onChange(e);
        }
      }
    };

    // The custom circle is decorative; clicking it clicks the real input so
    // grouped and standalone radios behave exactly like native ones.
    const handleClick = () => {
      if (!finalDisabled) inputRef.current?.click();
    };

    return (
      <div
        className={merge(
          `sb inline-flex items-start ${sizeClasses.container}`,
          className,
          classNames?.base,
        )}
        style={styles?.base}
      >
        <div className="relative flex items-center flex-shrink-0">
          {/* Hidden native radio */}
          <input
            ref={inputRef}
            id={inputId}
            type="radio"
            name={groupContext?.name}
            required={groupContext?.isRequired}
            value={value}
            checked={isChecked}
            disabled={finalDisabled}
            onChange={handleChange}
            className="sb sr-only peer"
            {...props}
            aria-describedby={describedBy(
              props["aria-describedby"],
              description ? descriptionId : undefined,
            )}
          />

          {/* Custom radio circle */}
          <div
            className={merge(
              `${sizeClasses.radio}
              sb-radio-control
              ${finalDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
              rounded-full
              flex items-center justify-center
              relative overflow-hidden
              transition-[scale,opacity,border-color,background-color] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
              transform-gpu
              ${isChecked ? "scale-105" : "scale-100"}
              ${!finalDisabled ? "sb-press sb-press-sm" : ""}`,
              classNames?.control,
            )}
            data-variant={finalVariant}
            style={{
              ...({ "--sb-radio-accent": accent } as React.CSSProperties),
              ...styles?.control,
            }}
            onClick={handleClick}
            aria-hidden="true"
          >
            {/* Inner dot with smooth animation */}
            <div
              className={merge(
                `${icon ? "sb-radio-icon flex size-[70%] items-center justify-center text-xs leading-none [&>svg]:size-full" : `${sizeClasses.dot} sb-radio-dot rounded-full`}
                transition-[scale,opacity,background-color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]
                transform-gpu
                ${isChecked ? "scale-100 opacity-100" : "scale-0 opacity-0"}`,
                classNames?.dot,
              )}
              style={styles?.dot}
            >
              {icon}
            </div>
          </div>
        </div>

        {/* Label section */}
        {(children || description) && (
          <div className="min-w-0">
            {children && (
              <label
                htmlFor={inputId}
                className={merge(
                  `${sizeClasses.text}
                font-medium
                cursor-pointer
                ${finalDisabled ? "opacity-50 cursor-not-allowed" : ""}
                ${finalInvalid ? "text-danger-600" : "text-default-900"}
                transition-colors duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
                block
                select-none
                leading-tight`,
                  classNames?.label,
                )}
                style={styles?.label}
              >
                {children}
              </label>
            )}
            {description && (
              <p
                id={descriptionId}
                className={merge(
                  `sb
                  text-xs
                  ${finalInvalid ? "text-danger-500" : "text-default-500"}
                  mt-1
                  leading-relaxed
                  ${finalDisabled ? "opacity-50" : ""}`,
                  classNames?.description,
                )}
                style={styles?.description}
              >
                {description}
              </p>
            )}
          </div>
        )}
      </div>
    );
  },
);

Radio.displayName = "Radio";

export default Radio;
