import "../../styles/base.css";
import "./styles.css";
import React, { useState, createContext, useContext, useId } from "react";
import { useFormField } from "../form/context";

type RadioGroupOrientation = "horizontal" | "vertical";
type RadioGroupSize = "sm" | "md" | "lg";
type RadioGroupColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";
type RadioGroupVariant =
  "solid" | "bordered" | "light" | "ghost" | "flat" | "soft" | "outline-filled";

interface RadioGroupContextType {
  value?: string;
  onChange?: (value: string) => void;
  name: string;
  size?: RadioGroupSize;
  color?: RadioGroupColor;
  variant?: RadioGroupVariant;
  disabled?: boolean;
  isInvalid?: boolean;
  isRequired?: boolean;
}

const RadioGroupContext = createContext<RadioGroupContextType | null>(null);

/** Group context, or null when the Radio is used on its own. */
export const useOptionalRadioGroup = () => useContext(RadioGroupContext);

export const useRadioGroup = () => {
  const context = useContext(RadioGroupContext);
  if (!context) {
    throw new Error("useRadioGroup must be used within RadioGroup");
  }
  return context;
};

/** Inner parts of RadioGroup that `classNames` can style. */
export type RadioGroupSlot = "base" | "label" | "wrapper" | "description" | "errorMessage";

interface RadioGroupProps {
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<RadioGroupSlot, string>>;
  children: React.ReactNode;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  orientation?: RadioGroupOrientation;
  size?: RadioGroupSize;
  color?: RadioGroupColor;
  variant?: RadioGroupVariant;
  disabled?: boolean;
  /** Alias of `disabled`, matching the other form components. */
  isDisabled?: boolean;
  isInvalid?: boolean;
  isRequired?: boolean;
  label?: string;
  description?: string;
  errorMessage?: string;
  className?: string;
}

const RadioGroup: React.FC<RadioGroupProps> = ({
  children,
  value,
  defaultValue,
  onChange,
  name,
  orientation = "vertical",
  size = "md",
  color = "primary",
  variant = "solid",
  disabled: disabledProp = false,
  isDisabled = false,
  isInvalid: isInvalidProp = false,
  isRequired = false,
  label,
  description,
  errorMessage: errorMessageProp,
  className = "",
  classNames,
}) => {
  const disabled = disabledProp || isDisabled;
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
    horizontal: "flex flex-row flex-wrap gap-4",
    vertical: "flex flex-col gap-3",
  };

  const variantSpacing = {
    solid: "gap-3",
    bordered: "gap-4", // More spacing for better visual separation
    light: "gap-2",
    ghost: "gap-3", // Slightly more spacing for ghost variant
    flat: "gap-3", // Better spacing for flat variant
    soft: "gap-2",
    "outline-filled": "gap-2",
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
      <div className={`sb w-full ${className} ${classNames?.base ?? ""}`}>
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
};

export default RadioGroup;
