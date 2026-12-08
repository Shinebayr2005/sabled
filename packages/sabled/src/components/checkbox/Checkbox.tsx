import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef } from "react";
import { useCheckboxGroup } from "./context";
import { useFormField } from "../form/context";
import { toLegacySize, type SbColor, type SbLegacySize, type SbSize } from "../../utils/props";
import { legacySize, renamed } from "../../utils/deprecate";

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
  /** Label content, like Radio and Switch (`label` wins when both are set). */
  children?: React.ReactNode;
  indeterminate?: boolean;
  /** Marks the checkbox as invalid: red styling and `aria-invalid`. */
  invalid?: boolean;
  /** @deprecated Use `invalid`. Removed in 1.0. */
  error?: boolean;
  /** @deprecated Use `invalid`. Removed in 1.0. */
  isInvalid?: boolean;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  /** Called with the new checked state (simpler than onChange's event). */
  onValueChange?: (checked: boolean) => void;
  /** Extra classes for inner parts (`className` styles the input itself). */
  classNames?: Partial<Record<CheckboxSlot, string>>;
  /** Help text under the label. */
  description?: React.ReactNode;
  /** Shown under the label when `invalid`. */
  errorMessage?: React.ReactNode;
  /** @deprecated Use `description`. Removed in 1.0. */
  helperText?: string;
  /** @deprecated Use `errorMessage`. Removed in 1.0. */
  errorText?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      size: sizeOwn,
      color: colorOwn,
      label: labelProp,
      children,
      indeterminate = false,
      error: legacyError,
      invalid: rawIsInvalid = false,
      isInvalid: legacyIsInvalid,
      disabled: rawIsDisabled = false,
      isDisabled: legacyIsDisabled,
      description,
      errorMessage: errorMessageProp,
      onValueChange,
      onChange,
      classNames,
      helperText: legacyHelperText,
      errorText: legacyErrorText,
      className = "",
      checked: checkedOwn,
      name,
      id,
      ...props
    },
    ref,
  ) => {
    const isInvalid = renamed(
      "Checkbox",
      "error",
      "invalid",
      legacyError,
      renamed("Checkbox", "isInvalid", "invalid", legacyIsInvalid, rawIsInvalid),
    );
    const helperText = renamed(
      "Checkbox",
      "helperText",
      "description",
      legacyHelperText,
      description,
    );
    const errorText = renamed(
      "Checkbox",
      "errorText",
      "errorMessage",
      legacyErrorText,
      errorMessageProp,
    );
    const isDisabled = renamed(
      "Checkbox",
      "isDisabled",
      "disabled",
      legacyIsDisabled,
      rawIsDisabled,
    );
    const label = labelProp ?? children;
    // inside a CheckboxGroup, the group owns checked state, name and look
    const group = useCheckboxGroup();
    const own = props.value === undefined ? undefined : String(props.value);
    const checked = group && own !== undefined ? group.value.includes(own) : checkedOwn;
    const color = colorOwn ?? group?.color ?? "primary";
    const size = toLegacySize<SbLegacySize>(legacySize("Checkbox", sizeOwn) ?? group?.size ?? "md");
    // on its own inside a <Form> (e.g. "I accept the terms"), it shows its own error
    const field = useFormField(group ? undefined : name);
    const error = isInvalid || !!group?.isInvalid || !!field.error;
    const disabled = isDisabled || !!group?.isDisabled;
    const innerRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => innerRef.current as HTMLInputElement);

    // `indeterminate` only exists as a DOM property, not as an HTML attribute
    useEffect(() => {
      if (innerRef.current) innerRef.current.indeterminate = indeterminate;
    }, [indeterminate]);

    const generatedId = useId();
    const inputId = id ?? generatedId;
    const helperId = `${inputId}-helper`;
    const errorMessage = field.error ?? errorText;
    const helper = error && errorMessage ? errorMessage : helperText;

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
              name={group?.name ?? name}
              onChange={(e) => {
                field.clear();
                if (group && own !== undefined) group.toggle(own, e.target.checked);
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
