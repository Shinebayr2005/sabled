import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef } from "react";
import { toLegacySize, type SbColor, type SbLegacySize, type SbSize } from "../../utils/props";

export type CheckboxSize = SbSize | SbLegacySize;
export type CheckboxColor = SbColor;

/** Inner parts of Checkbox that `classNames` can style. */
export type CheckboxSlot = "base" | "input" | "label" | "helper";

export interface CheckboxProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size" | "type"
> {
  size?: CheckboxSize;
  color?: CheckboxColor;
  label?: React.ReactNode;
  indeterminate?: boolean;
  error?: boolean;
  /** Alias of `error`. */
  isInvalid?: boolean;
  /** Alias of `disabled`. */
  isDisabled?: boolean;
  /** Called with the new checked state (simpler than onChange's event). */
  onValueChange?: (checked: boolean) => void;
  /** Extra classes for inner parts (`className` styles the input itself). */
  classNames?: Partial<Record<CheckboxSlot, string>>;
  helperText?: string;
  errorText?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      size: sizeProp = "md",
      color = "primary",
      label,
      indeterminate = false,
      error: errorProp = false,
      isInvalid = false,
      isDisabled = false,
      onValueChange,
      onChange,
      classNames,
      helperText,
      errorText,
      className = "",
      disabled: disabledProp = false,
      checked,
      id,
      ...props
    },
    ref,
  ) => {
    const size = toLegacySize<SbLegacySize>(sizeProp);
    const error = errorProp || isInvalid;
    const disabled = disabledProp || isDisabled;
    const innerRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => innerRef.current as HTMLInputElement);

    // `indeterminate` only exists as a DOM property, not as an HTML attribute
    useEffect(() => {
      if (innerRef.current) innerRef.current.indeterminate = indeterminate;
    }, [indeterminate]);

    const generatedId = useId();
    const inputId = id ?? generatedId;
    const helperId = `${inputId}-helper`;
    const helper = error && errorText ? errorText : helperText;

    const sizeClasses = {
      small: "w-4 h-4",
      medium: "w-5 h-5",
      large: "w-6 h-6",
    };

    const getColorClasses = () => {
      const baseColor = error ? "danger" : color;

      // Native checkboxes take their checked color from `accent-color`, not `color`.
      const colorMap = {
        default: "accent-default-600 focus:ring-default-500/20 border-default-300",
        primary: "accent-primary focus:ring-primary/20 border-default-300",
        secondary: "accent-secondary focus:ring-secondary/20 border-default-300",
        warning: "accent-warning focus:ring-warning/20 border-warning-300",
        danger: "accent-danger-500 focus:ring-danger-500/20 border-danger-300",
        success: "accent-success-500 focus:ring-success-500/20 border-success-300",
      };

      return colorMap[baseColor];
    };

    const helperColor = error ? "text-danger-600" : "text-default-500";

    return (
      <div className={`sb flex flex-col ${classNames?.base ?? ""}`}>
        <div className="flex items-start">
          <div className="flex items-center h-5">
            <input
              ref={innerRef}
              id={inputId}
              type="checkbox"
              className={`sb 
              ${sizeClasses[size]}
              ${getColorClasses()}
              ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
              rounded border-2 focus:ring-2 focus:ring-opacity-20 transition-all duration-200
              ${className} ${classNames?.input ?? ""}
            `}
              disabled={disabled}
              checked={checked}
              aria-invalid={error || undefined}
              aria-describedby={helper ? helperId : undefined}
              onChange={(e) => {
                onChange?.(e);
                onValueChange?.(e.target.checked);
              }}
              {...props}
            />
          </div>

          {label && (
            <div className="ml-3">
              <label
                htmlFor={inputId}
                className={`
                text-sm font-medium cursor-pointer
                ${disabled ? "opacity-50 cursor-not-allowed" : ""}
                ${error ? "text-danger-600" : "text-default-700"}
                ${classNames?.label ?? ""}
              `}
              >
                {label}
              </label>
            </div>
          )}
        </div>

        {helper && (
          <p
            id={helperId}
            className={`sb mt-1 text-sm ${helperColor} ${label ? "ml-8" : ""} ${classNames?.helper ?? ""}`}
          >
            {helper}
          </p>
        )}
      </div>
    );
  },
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
