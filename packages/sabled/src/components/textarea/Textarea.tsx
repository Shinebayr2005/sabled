import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId, useState } from "react";
import { useFormField } from "../form/context";

export type TextareaVariant = "flat" | "faded" | "bordered" | "underlined";
export type TextareaSize = "sm" | "md" | "lg";
export type TextareaColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";
export type TextareaRadius = "none" | "sm" | "md" | "lg" | "full";

/** Inner parts of Textarea that `classNames` can style. */
export type TextareaSlot = "base" | "label" | "textarea" | "helper" | "counter";

export interface TextareaProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "size"
> {
  variant?: TextareaVariant;
  size?: TextareaSize;
  color?: TextareaColor;
  radius?: TextareaRadius;
  label?: string;
  description?: string;
  errorMessage?: string;
  isInvalid?: boolean;
  isRequired?: boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  fullWidth?: boolean;
  resize?: "none" | "vertical" | "horizontal" | "both";
  maxLength?: number;
  showCharCount?: boolean;
  minRows?: number;
  maxRows?: number;
  /** Called with the new text on every change (simpler than onChange's event). */
  onValueChange?: (value: string) => void;
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<TextareaSlot, string>>;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      variant = "flat",
      size = "md",
      color = "default",
      radius = "md",
      label,
      description,
      errorMessage: errorMessageProp,
      isInvalid: isInvalidProp = false,
      isRequired = false,
      isDisabled = false,
      isReadOnly = false,
      fullWidth = false,
      resize = "vertical",
      maxLength,
      showCharCount = false,
      minRows = 3,
      maxRows,
      className = "",
      value,
      defaultValue,
      onChange,
      onValueChange,
      classNames,
      onFocus,
      onBlur,
      id,
      ...props
    },
    ref,
  ) => {
    // inside a <Form>, the form can mark this field invalid by its name
    const field = useFormField(props.name);
    const isInvalid = isInvalidProp || !!field.error;
    const errorMessage = field.error ?? errorMessageProp;
    const [focused, setFocused] = useState(false);
    const [internalValue, setInternalValue] = useState(value ?? defaultValue ?? "");
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const helperId = `${textareaId}-helper`;

    const currentValue = value !== undefined ? value : internalValue;
    const charCount = typeof currentValue === "string" ? currentValue.length : 0;
    const showError = isInvalid && errorMessage;
    const currentColor = isInvalid ? "danger" : color;

    const sizeClasses = {
      sm: {
        textarea: "px-3 py-2 text-sm min-h-[60px]",
        label: "text-xs",
        description: "text-xs mt-1",
      },
      md: {
        textarea: "px-3 py-2.5 text-sm min-h-[80px]",
        label: "text-sm",
        description: "text-sm mt-1.5",
      },
      lg: {
        textarea: "px-4 py-3 text-base min-h-[100px]",
        label: "text-base",
        description: "text-sm mt-2",
      },
    };

    const radiusClasses = {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      full: "rounded-full",
    };

    const resizeClasses = {
      none: "resize-none",
      vertical: "resize-y",
      horizontal: "resize-x",
      both: "resize",
    };

    const colorClasses = {
      default: {
        flat: `border-2 ${focused ? "bg-content1 border-default-400" : "bg-default-100 hover:bg-default-200 border-transparent"}`,
        faded: `bg-default-50 border ${focused ? "border-default-400 bg-content1" : "border-default-200"}`,
        bordered: `bg-transparent border-2 ${focused ? "border-default-400" : "border-default-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${focused ? "border-default-400" : "border-default-300"}`,
      },
      primary: {
        flat: `border-2 ${focused ? "bg-content1 border-primary" : "bg-primary/5 hover:bg-primary/10 border-transparent"}`,
        faded: `bg-primary/5 border ${focused ? "border-primary bg-content1" : "border-primary/20"}`,
        bordered: `bg-transparent border-2 ${focused ? "border-primary" : "border-primary/30"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${focused ? "border-primary" : "border-primary/30"}`,
      },
      secondary: {
        flat: `border-2 ${focused ? "bg-content1 border-secondary-500" : "bg-secondary-50 hover:bg-secondary-100 border-transparent"}`,
        faded: `bg-secondary-50 border ${focused ? "border-secondary-500 bg-content1" : "border-secondary-200"}`,
        bordered: `bg-transparent border-2 ${focused ? "border-secondary-500" : "border-secondary-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${focused ? "border-secondary-500" : "border-secondary-300"}`,
      },
      success: {
        flat: `border-2 ${focused ? "bg-content1 border-success-500" : "bg-success-50 hover:bg-success-100 border-transparent"}`,
        faded: `bg-success-50 border ${focused ? "border-success-500 bg-content1" : "border-success-200"}`,
        bordered: `bg-transparent border-2 ${focused ? "border-success-500" : "border-success-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${focused ? "border-success-500" : "border-success-300"}`,
      },
      warning: {
        flat: `border-2 ${focused ? "bg-content1 border-warning-500" : "bg-warning-50 hover:bg-warning-100 border-transparent"}`,
        faded: `bg-warning-50 border ${focused ? "border-warning-500 bg-content1" : "border-warning-200"}`,
        bordered: `bg-transparent border-2 ${focused ? "border-warning-500" : "border-warning-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${focused ? "border-warning-500" : "border-warning-300"}`,
      },
      danger: {
        flat: `border-2 ${focused ? "bg-content1 border-danger-500" : "bg-danger-50 hover:bg-danger-100 border-transparent"}`,
        faded: `bg-danger-50 border ${focused ? "border-danger-500 bg-content1" : "border-danger-200"}`,
        bordered: `bg-transparent border-2 ${focused ? "border-danger-500" : "border-danger-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${focused ? "border-danger-500" : "border-danger-300"}`,
      },
    };

    const focusRingClasses = {
      default: "focus:ring-default-500/20",
      primary: "focus:ring-primary/20",
      secondary: "focus:ring-secondary-500/20",
      success: "focus:ring-success-500/20",
      warning: "focus:ring-warning-500/20",
      danger: "focus:ring-danger-500/20",
    };

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      if (value === undefined) {
        setInternalValue(newValue);
      }
      field.clear();
      onChange?.(e);
      onValueChange?.(newValue);
    };

    const textareaClasses = `
    w-full
    font-medium
    placeholder-default-500
    transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-offset-0
    disabled:opacity-50 disabled:cursor-not-allowed
    read-only:cursor-default
    ${sizeClasses[size].textarea}
    ${variant !== "underlined" ? radiusClasses[radius] : ""}
    ${colorClasses[currentColor][variant]}
    ${focusRingClasses[currentColor]}
    ${resizeClasses[resize]}
  `
      .replace(/\s+/g, " ")
      .trim();

    const labelClasses = `
    block font-medium mb-1.5
    ${sizeClasses[size].label}
    ${isInvalid ? "text-danger-600" : "text-default-700"}
    ${isRequired ? "after:content-['*'] after:text-danger-500 after:ml-1" : ""}
  `
      .replace(/\s+/g, " ")
      .trim();

    return (
      <div className={`sb ${fullWidth ? "w-full" : ""} ${className} ${classNames?.base ?? ""}`}>
        {label && (
          <label htmlFor={textareaId} className={`${labelClasses} ${classNames?.label ?? ""}`}>
            {label}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          value={currentValue}
          onChange={handleChange}
          aria-invalid={isInvalid || undefined}
          aria-describedby={description || showError ? helperId : undefined}
          disabled={isDisabled}
          readOnly={isReadOnly}
          required={isRequired}
          rows={minRows}
          maxLength={maxLength}
          className={`sb ${textareaClasses} ${classNames?.textarea ?? ""}`}
          style={{
            maxHeight: maxRows ? `${maxRows * 1.5}rem` : undefined,
          }}
          {...props}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
        />

        <div className="flex justify-between items-start mt-1.5">
          <div
            id={helperId}
            className={`${sizeClasses[size].description} ${showError ? "text-danger-600" : "text-default-500"} ${classNames?.helper ?? ""}`}
          >
            {showError ? errorMessage : description}
          </div>
          {showCharCount && maxLength && (
            <div
              className={`text-sm ${charCount > maxLength * 0.9 ? "text-danger-500" : "text-default-500"} ${classNames?.counter ?? ""}`}
            >
              {charCount}/{maxLength}
            </div>
          )}
        </div>
      </div>
    );
  },
);

Textarea.displayName = "Textarea";

export default Textarea;
