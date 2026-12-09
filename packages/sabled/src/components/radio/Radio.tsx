import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId, useImperativeHandle, useRef } from "react";
import { useOptionalRadioGroup } from "./context";
import { renamed, renamedValue } from "../../utils/deprecate";
import { RADIO_RENAMES } from "../../utils/renames";

export type RadioSize = "sm" | "md" | "lg";
export type RadioColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";
export type RadioVariant = "solid" | "outlined" | "light" | "ghost" | "flat";
/** Old RadioVariant values, accepted until 1.0. */
export type LegacyRadioVariant = "bordered" | "soft" | "outline-filled";

/** Inner parts of Radio that `classNames` can style. */
export type RadioSlot = "base" | "control" | "dot" | "label" | "description";

interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<RadioSlot, string>>;
  value: string;
  children?: React.ReactNode;
  size?: RadioSize;
  color?: RadioColor;
  variant?: RadioVariant | LegacyRadioVariant;
  description?: string;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  className?: string;
}

const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      value,
      children,
      size,
      color,
      variant: rawVariant,
      description,
      disabled: rawIsDisabled,
      isDisabled: legacyIsDisabled,
      className = "",
      classNames,
      onChange,
      id,
      ...props
    },
    ref,
  ) => {
    const isDisabled = renamed("Radio", "isDisabled", "disabled", legacyIsDisabled, rawIsDisabled);
    const variant = renamedValue<RadioVariant, LegacyRadioVariant>(
      "Radio",
      "variant",
      rawVariant,
      RADIO_RENAMES,
    );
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
          spacing: "ml-2",
          container: "gap-2",
        },
        md: {
          radio: "w-5 h-5",
          dot: "w-2 h-2",
          text: "text-sm",
          spacing: "ml-3",
          container: "gap-3",
        },
        lg: {
          radio: "w-6 h-6",
          dot: "w-2.5 h-2.5",
          text: "text-base",
          spacing: "ml-3",
          container: "gap-3",
        },
      };

      return sizeVariants[finalSize];
    };

    // Update the getColorClasses function with improved variant styling:
    const getColorClasses = () => {
      const baseColor = finalInvalid ? "danger" : finalColor;

      const colorVariants = {
        default: {
          solid: {
            base: "border-2 border-default-300 bg-content1",
            checked:
              "border-default-900 bg-default-900 shadow-md shadow-default-500/40 scale-[1.02]",
            hover:
              "hover:border-default-400 hover:shadow-sm hover:scale-[1.01] active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-content1",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-default-500",
          },
          outlined: {
            base: "border-2 border-default-300/70 bg-content1 shadow-sm backdrop-blur-sm",
            checked:
              "border-default-700 bg-default-50/80 ring-2 ring-default-500/40 shadow-md border-default-600",
            hover:
              "hover:bg-default-50/60 hover:border-default-600 hover:shadow-sm active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-default-700",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-default-500",
          },
          light: {
            base: "border border-default-200/30 bg-default-500/5",
            checked: "bg-default-500/10 border-default-400/40 ring-1 ring-default-300/40",
            hover:
              "hover:bg-default-500/10 active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-default-700",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-default-400",
          },
          ghost: {
            base: "border border-transparent bg-transparent",
            checked: "bg-default-100/80 border border-default-200/60 shadow-sm backdrop-blur-sm",
            hover:
              "hover:bg-default-50/40 hover:border-default-200/40 active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-default-700",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-default-400",
          },
          flat: {
            base: "border-0 bg-default-100/60 shadow-inner",
            checked: "bg-default-200/80 shadow-md ring-1 ring-default-300/50",
            hover:
              "hover:bg-default-100/70 hover:shadow-sm active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-default-700",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-default-400",
          },
        },
        primary: {
          solid: {
            base: "border-2 border-default-300 bg-content1",
            checked:
              "border-primary bg-gradient-to-r from-primary to-primary-600 shadow-md shadow-primary/40 scale-[1.02]",
            hover:
              "hover:border-primary/80 hover:shadow-sm hover:scale-[1.01] active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-content1",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-primary",
          },
          outlined: {
            base: "border-2 border-primary/50 bg-content1 shadow-sm backdrop-blur-sm",
            checked: "border-primary bg-primary/8 ring-2 ring-primary/40 shadow-md border-primary",
            hover:
              "hover:bg-primary/5 hover:border-primary/80 hover:shadow-sm active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-primary",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-primary",
          },
          light: {
            base: "border border-primary/20 bg-primary/5",
            checked: "bg-primary/10 border-primary/30 ring-1 ring-primary/40",
            hover:
              "hover:bg-primary/10 active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-primary",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-primary",
          },
          ghost: {
            base: "border border-transparent bg-transparent",
            checked: "bg-primary/8 border border-primary/30 shadow-sm backdrop-blur-sm",
            hover:
              "hover:bg-primary/4 hover:border-primary/20 active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-primary",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-primary",
          },
          flat: {
            base: "border-0 bg-primary/8 shadow-inner",
            checked: "bg-primary/20 shadow-md ring-1 ring-primary/40",
            hover:
              "hover:bg-primary/12 hover:shadow-sm active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-primary",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-primary",
          },
        },
        secondary: {
          solid: {
            base: "border-2 border-default-300 bg-content1",
            checked:
              "border-info-600 bg-gradient-to-r from-info-500 to-info-700 shadow-md shadow-info-500/40 scale-[1.02]",
            hover:
              "hover:border-info-400 hover:shadow-sm hover:scale-[1.01] active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-content1",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-info-500",
          },
          outlined: {
            base: "border-2 border-info-500/50 bg-content1 shadow-sm backdrop-blur-sm",
            checked:
              "border-info-600 bg-info-500/8 ring-2 ring-info-500/40 shadow-md border-info-600",
            hover:
              "hover:bg-info-500/5 hover:border-info-600/80 hover:shadow-sm active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-info-600",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-info-500",
          },
          light: {
            base: "border border-info-200/30 bg-info-500/5",
            checked: "bg-info-500/10 border-info-400/40 ring-1 ring-info-300/40",
            hover:
              "hover:bg-info-500/10 active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-info-600",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-info-500",
          },
          ghost: {
            base: "border border-transparent bg-transparent",
            checked: "bg-info-500/8 border border-info-500/30 shadow-sm backdrop-blur-sm",
            hover:
              "hover:bg-info-500/4 hover:border-info-500/20 active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-info-600",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-info-500",
          },
          flat: {
            base: "border-0 bg-info-500/8 shadow-inner",
            checked: "bg-info-500/20 shadow-md ring-1 ring-info-500/40",
            hover:
              "hover:bg-info-500/12 hover:shadow-sm active:scale-[0.98] transition-all duration-200 ease-in-out",
            dot: "bg-info-600",
            focus:
              "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-info-500",
          },
        },
        success: {
          solid: {
            base: "border-2 border-default-300 bg-content1",
            checked: "border-success-600 bg-success-600 shadow-lg shadow-success-500/25",
            hover: "hover:border-success-500 hover:shadow-sm",
            dot: "bg-content1",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-success-500/20",
          },
          outlined: {
            base: "border-2 border-success-200/60 bg-content1 shadow-sm",
            checked:
              "border-success-600 bg-content1 ring-4 ring-success-200/60 shadow-md shadow-success-400/20",
            hover:
              "hover:border-success-400 hover:ring-2 hover:ring-success-200/40 hover:shadow-sm",
            dot: "bg-success-600",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-success-500/20",
          },
          light: {
            base: "border-2 border-success-200/60 bg-success-50/50",
            checked:
              "border-success-600 bg-success-100 shadow-inner ring-2 ring-success-400/50 backdrop-blur-sm",
            hover: "hover:border-success-300 hover:bg-success-50",
            dot: "bg-success-700",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-success-500/20",
          },
          ghost: {
            base: "border-2 border-transparent bg-success-50/40 hover:bg-success-100/60",
            checked: "border-0 bg-success-100 shadow-sm ring-2 ring-success-300/40",
            hover: "hover:bg-success-50",
            dot: "bg-success-600",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-success-500/20",
          },
          flat: {
            base: "border-0 bg-success-100 shadow-inner",
            checked:
              "bg-success-300/90 shadow-lg ring-3 ring-success-500/40 border border-success-500/50",
            hover: "hover:bg-success-100 hover:shadow-sm",
            dot: "bg-success-600",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-success-500/20",
          },
        },
        warning: {
          solid: {
            base: "border-2 border-default-300 bg-content1",
            checked: "border-warning-500 bg-warning-500 shadow-lg shadow-warning-400/25",
            hover: "hover:border-warning-400 hover:shadow-sm",
            dot: "bg-content1",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-warning-500/20",
          },
          outlined: {
            base: "border-2 border-warning-200/60 bg-content1 shadow-sm",
            checked:
              "border-warning-500 bg-content1 ring-4 ring-warning-200/60 shadow-md shadow-warning-400/20",
            hover:
              "hover:border-warning-400 hover:ring-2 hover:ring-warning-200/40 hover:shadow-sm",
            dot: "bg-warning-600",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-warning-500/20",
          },
          light: {
            base: "border-2 border-warning-200/60 bg-warning-50/50",
            checked:
              "border-warning-600 bg-warning-100 shadow-inner ring-2 ring-warning-400/50 backdrop-blur-sm",
            hover: "hover:border-warning-300 hover:bg-warning-50",
            dot: "bg-warning-700",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-warning-500/20",
          },
          ghost: {
            base: "border-2 border-transparent bg-warning-50/40 hover:bg-warning-100/60",
            checked: "border-0 bg-warning-100 shadow-sm ring-2 ring-warning-300/40",
            hover: "hover:bg-warning-50",
            dot: "bg-warning-600",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-warning-500/20",
          },
          flat: {
            base: "border-0 bg-warning-100 shadow-inner",
            checked:
              "bg-warning-300/90 shadow-lg ring-3 ring-warning-500/40 border border-warning-500/50",
            hover: "hover:bg-warning-100 hover:shadow-sm",
            dot: "bg-warning-600",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-warning-500/20",
          },
        },
        danger: {
          solid: {
            base: "border-2 border-default-300 bg-content1",
            checked: "border-danger-600 bg-danger-600 shadow-lg shadow-danger-500/25",
            hover: "hover:border-danger-500 hover:shadow-sm",
            dot: "bg-content1",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-danger-500/20",
          },
          outlined: {
            base: "border-2 border-danger-200/60 bg-content1 shadow-sm",
            checked:
              "border-danger-600 bg-content1 ring-4 ring-danger-200/60 shadow-md shadow-danger-400/20",
            hover: "hover:border-danger-400 hover:ring-2 hover:ring-danger-200/40 hover:shadow-sm",
            dot: "bg-danger-600",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-danger-500/20",
          },
          light: {
            base: "border-2 border-danger-200/60 bg-danger-50/50",
            checked:
              "border-danger-600 bg-danger-100 shadow-inner ring-2 ring-danger-400/50 backdrop-blur-sm",
            hover: "hover:border-danger-300 hover:bg-danger-50",
            dot: "bg-danger-700",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-danger-500/20",
          },
          ghost: {
            base: "border-2 border-transparent bg-danger-50/40 hover:bg-danger-100/60",
            checked: "border-0 bg-danger-100 shadow-sm ring-2 ring-danger-300/40",
            hover: "hover:bg-danger-50",
            dot: "bg-danger-600",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-danger-500/20",
          },
          flat: {
            base: "border-0 bg-danger-100 shadow-inner",
            checked:
              "bg-danger-300/90 shadow-lg ring-3 ring-danger-500/40 border border-danger-500/50",
            hover: "hover:bg-danger-100 hover:shadow-sm",
            dot: "bg-danger-600",
            focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-danger-500/20",
          },
        },
      };

      return colorVariants[baseColor][finalVariant];
    };

    const sizeClasses = getSizeClasses();
    const colorClasses = getColorClasses();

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
        className={`sb flex items-start ${sizeClasses.container} ${className} ${classNames?.base ?? ""}`}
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
            aria-describedby={description ? descriptionId : undefined}
            {...props}
          />

          {/* Custom radio circle */}
          <div
            className={`
              ${sizeClasses.radio}
              ${isChecked ? colorClasses.checked : colorClasses.base}
              ${!finalDisabled && !isChecked ? colorClasses.hover : ""}
              ${colorClasses.focus}
              ${finalDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
              rounded-full
              flex items-center justify-center
              relative overflow-hidden
              transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
              transform-gpu
              ${isChecked ? "scale-105" : "scale-100"}
              ${!finalDisabled ? "hover:scale-105 active:scale-95" : ""}
              ${classNames?.control ?? ""}
            `}
            onClick={handleClick}
            aria-hidden="true"
          >
            {/* Inner dot with smooth animation */}
            <div
              className={`
                ${sizeClasses.dot}
                ${colorClasses.dot}
                rounded-full
                transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
                transform-gpu
                ${isChecked ? "scale-100 opacity-100" : "scale-0 opacity-0"}
                ${classNames?.dot ?? ""}
              `}
            />
          </div>
        </div>

        {/* Label section */}
        {children && (
          <div className={`${sizeClasses.spacing} flex-1 min-w-0`}>
            <label
              htmlFor={inputId}
              className={`
                ${sizeClasses.text} 
                font-medium 
                cursor-pointer
                ${finalDisabled ? "opacity-50 cursor-not-allowed" : ""}
                ${finalInvalid ? "text-danger-600" : "text-default-900"}
                transition-colors duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
                block 
                select-none
                leading-tight
                ${classNames?.label ?? ""}
              `}
            >
              {children}
            </label>
            {description && (
              <p
                id={descriptionId}
                className={`sb 
                  text-xs 
                  ${finalInvalid ? "text-danger-500" : "text-default-500"} 
                  mt-1 
                  leading-relaxed
                  ${finalDisabled ? "opacity-50" : ""}
                  ${classNames?.description ?? ""}
                `}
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
