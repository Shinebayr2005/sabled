import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useState, useId } from "react";
import { useFormField } from "../form/context";
import Radio, { type LegacyRadioVariant } from "./Radio";

import {
  RadioGroupContext,
  type RadioGroupColor,
  type RadioGroupContextType,
  type RadioGroupOrientation,
  type RadioGroupSize,
  type RadioGroupVariant,
} from "./context";
import { itemDisabled, renamed, renamedValue } from "../../utils/deprecate";
import { RADIO_RENAMES } from "../../utils/renames";

/** Inner parts of RadioGroup that `classNames` can style. */
export type RadioGroupSlot = "base" | "label" | "wrapper" | "description" | "errorMessage";

/** An item of RadioGroup's `options` list. */
export interface RadioGroupOption {
  value: string;
  label: React.ReactNode;
  description?: string;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
}

export interface RadioGroupProps {
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<RadioGroupSlot, string>>;
  children?: React.ReactNode;
  /** Render radios from data instead of children (antd style). Strings use the same text as value and label. */
  options?: Array<string | RadioGroupOption>;
  /** Same as `onChange`; matches the other form components. */
  onValueChange?: (value: string) => void;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  orientation?: RadioGroupOrientation;
  size?: RadioGroupSize;
  color?: RadioGroupColor;
  variant?: RadioGroupVariant | LegacyRadioVariant;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  invalid?: boolean;
  /** @deprecated Use `invalid`. Removed in 1.0. */
  isInvalid?: boolean;
  required?: boolean;
  /** @deprecated Use `required`. Removed in 1.0. */
  isRequired?: boolean;
  label?: React.ReactNode;
  description?: React.ReactNode;
  errorMessage?: React.ReactNode;
  className?: string;
}

const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  {
    children,
    value,
    defaultValue,
    onChange,
    onValueChange,
    options,
    name,
    orientation = "vertical",
    size = "md",
    color = "primary",
    variant: rawVariant = "solid",
    disabled: rawDisabledProp = false,
    isDisabled: legacyIsDisabled,
    invalid: rawIsInvalidProp = false,
    isInvalid: legacyIsInvalid,
    required: rawIsRequired = false,
    isRequired: legacyIsRequired,
    label,
    description,
    errorMessage: errorMessageProp,
    className = "",
    classNames,
  },
  ref,
) {
  const variant = renamedValue<RadioGroupVariant, LegacyRadioVariant>(
    "RadioGroup",
    "variant",
    rawVariant,
    RADIO_RENAMES,
  );
  const disabledProp = renamed(
    "RadioGroup",
    "isDisabled",
    "disabled",
    legacyIsDisabled,
    rawDisabledProp,
  );
  const isInvalidProp = renamed(
    "RadioGroup",
    "isInvalid",
    "invalid",
    legacyIsInvalid,
    rawIsInvalidProp,
  );
  const isRequired = renamed(
    "RadioGroup",
    "isRequired",
    "required",
    legacyIsRequired,
    rawIsRequired,
  );
  const disabled = disabledProp;
  const field = useFormField(name);
  const isInvalid = isInvalidProp || !!field.error;
  const errorMessage = field.error ?? errorMessageProp;
  const [internalValue, setInternalValue] = useState(defaultValue || "");
  const groupId = useId();
  const groupName = name || `radio-group-${groupId}`;

  // Determine current value (controlled vs uncontrolled)
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;

  const handleChange = (newValue: string) => {
    field.clear();
    if (!isControlled) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
    onValueChange?.(newValue);
  };

  const contextValue: RadioGroupContextType = {
    value: currentValue,
    onChange: handleChange,
    name: groupName,
    size,
    color,
    variant,
    disabled,
    isInvalid,
    isRequired,
  };

  const orientationClasses = {
    // gap comes from the line below only: two gap classes would fight
    horizontal: "flex flex-row flex-wrap",
    vertical: "flex flex-col",
  };

  const variantSpacing = {
    solid: "gap-3",
    outlined: "gap-4", // More spacing for better visual separation
    light: "gap-2",
    ghost: "gap-3", // Slightly more spacing for ghost variant
    flat: "gap-3", // Better spacing for flat variant
  };

  // Focus ring classes matching Button component
  // const focusClasses = {
  //   default: "focus-within:ring-default-500",
  //   primary: "focus-within:ring-primary",
  //   secondary: "focus-within:ring-secondary",
  //   success: "focus-within:ring-success-500",
  //   warning: "focus-within:ring-warning-500",
  //   danger: "focus-within:ring-danger-500",
  // };

  return (
    <RadioGroupContext.Provider value={contextValue}>
      <div ref={ref} className={`sb w-full ${className} ${classNames?.base ?? ""}`}>
        {/* Group Label */}
        {label && (
          <div className="mb-4">
            {/* Not a <label>: a group has no single control to point at */}
            <span
              id={`${groupName}-label`}
              className={`block text-sm font-semibold transition-colors duration-200 ${
                isInvalid ? "text-danger-600" : "text-default-800"
              } ${classNames?.label ?? ""}`}
            >
              {label}
              {isRequired && (
                <span className="text-danger-500 ml-1" aria-hidden="true">
                  *
                </span>
              )}
            </span>
            {description && (
              <p
                id={`${groupName}-description`}
                className={`sb text-xs text-default-600 mt-1 leading-relaxed ${classNames?.description ?? ""}`}
              >
                {description}
              </p>
            )}
          </div>
        )}

        {/* Radio Options */}
        <div
          className={`
    ${orientationClasses[orientation]} 
    ${orientation === "vertical" ? variantSpacing[variant] : "gap-4"}
    ${classNames?.wrapper ?? ""}
  `}
          role="radiogroup"
          aria-labelledby={label ? `${groupName}-label` : undefined}
          aria-required={isRequired || undefined}
          aria-invalid={isInvalid || undefined}
          aria-describedby={
            [
              label && description ? `${groupName}-description` : undefined,
              isInvalid && errorMessage ? `${groupName}-error` : undefined,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
        >
          {options?.map((option) => {
            const o = typeof option === "string" ? { value: option, label: option } : option;
            return (
              <Radio
                key={o.value}
                value={o.value}
                description={o.description}
                disabled={itemDisabled("RadioGroup", o)}
              >
                {o.label}
              </Radio>
            );
          })}
          {children}
        </div>

        {/* Error Message */}
        {isInvalid && errorMessage && (
          <p
            id={`${groupName}-error`}
            className={`sb mt-3 text-xs text-danger-600 transition-colors duration-200 flex items-center gap-1 ${classNames?.errorMessage ?? ""}`}
          >
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            {errorMessage}
          </p>
        )}
      </div>
    </RadioGroupContext.Provider>
  );
});

RadioGroup.displayName = "RadioGroup";

export default RadioGroup;
