import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId, useImperativeHandle, useRef, useState } from "react";
import { useFormField } from "../form/context";
import { renamed, renamedValue } from "../../utils/deprecate";
import { FIELD_RENAMES } from "../../utils/renames";

export type InputVariant = "filled" | "faded" | "outlined" | "underlined";
/** Old InputVariant values, accepted until 1.0. */
type LegacyInputVariant = "flat" | "bordered";
export type InputSize = "sm" | "md" | "lg";
export type InputColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";
export type InputRadius = "none" | "sm" | "md" | "lg" | "full";

/** Inner parts of Input that `classNames` can style. */
export type InputSlot =
  | "base"
  | "label"
  | "inputWrapper"
  | "input"
  | "startContent"
  | "endContent"
  | "clearButton"
  | "passwordToggle"
  | "helper"
  | "counter";

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  variant?: InputVariant | LegacyInputVariant;
  size?: InputSize;
  color?: InputColor;
  radius?: InputRadius;
  label?: string;
  description?: string;
  errorMessage?: string;
  invalid?: boolean;
  /** @deprecated Use `invalid`. Removed in 1.0. */
  isInvalid?: boolean;
  required?: boolean;
  /** @deprecated Use `required`. Removed in 1.0. */
  isRequired?: boolean;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  readOnly?: boolean;
  /** @deprecated Use `readOnly`. Removed in 1.0. */
  isReadOnly?: boolean;
  startContent?: React.ReactNode;
  endContent?: React.ReactNode;
  fullWidth?: boolean;
  clearable?: boolean;
  /** @deprecated Use `clearable`. Removed in 1.0. */
  isClearable?: boolean;
  /** With `type="password"`: show an eye button that reveals the text. */
  showPasswordToggle?: boolean;
  /** Show "12/50" under the field; needs `maxLength`. */
  showCharCount?: boolean;
  /** Called with the new text on every change (simpler than onChange's event). */
  onValueChange?: (value: string) => void;
  /** Called after the clear button empties the field. */
  onClear?: () => void;
  /** Extra classes for inner parts, e.g. { label: "uppercase", input: "font-mono" }. */
  classNames?: Partial<Record<InputSlot, string>>;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant: rawVariant = "filled",
      size = "md",
      color = "default",
      radius = "md",
      label,
      description,
      errorMessage: errorMessageProp,
      invalid: rawIsInvalidProp = false,
      isInvalid: legacyIsInvalid,
      required: rawIsRequired = false,
      isRequired: legacyIsRequired,
      disabled: rawIsDisabled = false,
      isDisabled: legacyIsDisabled,
      readOnly: rawIsReadOnly = false,
      isReadOnly: legacyIsReadOnly,
      startContent,
      endContent,
      fullWidth = false,
      clearable: rawClearableProp = false,
      isClearable: legacyIsClearable,
      showPasswordToggle = true,
      showCharCount = false,
      type,
      maxLength,
      className = "",
      value,
      defaultValue,
      onChange,
      onValueChange,
      onClear,
      classNames,
      onFocus,
      onBlur,
      id,
      ...props
    },
    ref,
  ) => {
    const variant = renamedValue<InputVariant, LegacyInputVariant>(
      "Input",
      "variant",
      rawVariant,
      FIELD_RENAMES,
    );
    const isInvalidProp = renamed(
      "Input",
      "isInvalid",
      "invalid",
      legacyIsInvalid,
      rawIsInvalidProp,
    );
    const isRequired = renamed("Input", "isRequired", "required", legacyIsRequired, rawIsRequired);
    const isDisabled = renamed("Input", "isDisabled", "disabled", legacyIsDisabled, rawIsDisabled);
    const isReadOnly = renamed("Input", "isReadOnly", "readOnly", legacyIsReadOnly, rawIsReadOnly);
    const clearableProp = renamed(
      "Input",
      "isClearable",
      "clearable",
      legacyIsClearable,
      rawClearableProp,
    );
    // inside a <Form>, the form can mark this field invalid by its name
    const field = useFormField(props.name);
    const isInvalid = isInvalidProp || !!field.error;
    const errorMessage = field.error ?? errorMessageProp;
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
    const [focused, setFocused] = useState(false);
    const [revealed, setRevealed] = useState(false);
    const passwordToggle = type === "password" && showPasswordToggle && !isDisabled;
    // Uncontrolled mode starts from defaultValue; we always render `value`
    // ourselves, so defaultValue must not reach the <input> as well.
    const [internalValue, setInternalValue] = useState(value ?? defaultValue ?? "");

    const generatedId = useId();
    const inputId = id ?? generatedId;
    const helperId = `${inputId}-helper`;

    const currentValue = value !== undefined ? value : internalValue;
    const hasValue = Boolean(currentValue);
    const showError = isInvalid && errorMessage;
    const charCount = String(currentValue).length;
    const showCounter = showCharCount && maxLength !== undefined;
    const clearable = clearableProp;
    const canClear = clearable && hasValue && !isDisabled && !isReadOnly;
    const currentColor = isInvalid ? "danger" : color;

    const sizeClasses = {
      sm: {
        input: "px-3 py-1.5 text-sm min-h-8",
        label: "text-xs",
        description: "text-xs mt-1",
        content: "text-sm",
        startPadding: "pl-9",
        endPadding: "pr-9",
      },
      md: {
        input: "px-3 py-2 text-sm min-h-10",
        label: "text-sm",
        description: "text-sm mt-1.5",
        content: "text-sm",
        startPadding: "pl-10",
        endPadding: "pr-10",
      },
      lg: {
        input: "px-4 py-3 text-base min-h-12",
        label: "text-base",
        description: "text-sm mt-2",
        content: "text-base",
        startPadding: "pl-12",
        endPadding: "pr-12",
      },
    };

    const radiusClasses = {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      full: "rounded-full",
    };

    const colorClasses = {
      default: {
        filled: `border-2 ${focused ? "bg-content1 border-default-400" : "bg-default-100 hover:bg-default-200 border-transparent"}`,
        faded: `bg-default-50 border ${focused ? "border-default-400 bg-content1" : "border-default-200"}`,
        outlined: `bg-transparent border-2 ${focused ? "border-default-400" : "border-default-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${
          focused ? "border-default-400" : "border-default-300"
        }`,
      },
      primary: {
        filled: `border-2 ${focused ? "bg-content1 border-primary" : "bg-primary/5 hover:bg-primary/10 border-transparent"}`,
        faded: `bg-primary/5 border ${focused ? "border-primary bg-content1" : "border-primary/20"}`,
        outlined: `bg-transparent border-2 ${focused ? "border-primary" : "border-primary/30"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${
          focused ? "border-primary" : "border-primary/30"
        }`,
      },
      secondary: {
        filled: `border-2 ${focused ? "bg-content1 border-secondary-500" : "bg-secondary-50 hover:bg-secondary-100 border-transparent"}`,
        faded: `bg-secondary-50 border ${
          focused ? "border-secondary-500 bg-content1" : "border-secondary-200"
        }`,
        outlined: `bg-transparent border-2 ${focused ? "border-secondary-500" : "border-secondary-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${
          focused ? "border-secondary-500" : "border-secondary-300"
        }`,
      },
      success: {
        filled: `border-2 ${focused ? "bg-content1 border-success-500" : "bg-success-50 hover:bg-success-100 border-transparent"}`,
        faded: `bg-success-50 border ${focused ? "border-success-500 bg-content1" : "border-success-200"}`,
        outlined: `bg-transparent border-2 ${focused ? "border-success-500" : "border-success-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${
          focused ? "border-success-500" : "border-success-300"
        }`,
      },
      warning: {
        filled: `border-2 ${focused ? "bg-content1 border-warning-500" : "bg-warning-50 hover:bg-warning-100 border-transparent"}`,
        faded: `bg-warning-50 border ${
          focused ? "border-warning-500 bg-content1" : "border-warning-200"
        }`,
        outlined: `bg-transparent border-2 ${focused ? "border-warning-500" : "border-warning-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${
          focused ? "border-warning-500" : "border-warning-300"
        }`,
      },
      danger: {
        filled: `border-2 ${focused ? "bg-content1 border-danger-500" : "bg-danger-50 hover:bg-danger-100 border-transparent"}`,
        faded: `bg-danger-50 border ${focused ? "border-danger-500 bg-content1" : "border-danger-200"}`,
        outlined: `bg-transparent border-2 ${focused ? "border-danger-500" : "border-danger-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${
          focused ? "border-danger-500" : "border-danger-300"
        }`,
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      if (value === undefined) {
        setInternalValue(newValue);
      }
      field.clear();
      onChange?.(e);
      onValueChange?.(newValue);
    };

    // Clear like a user would: set the DOM value and dispatch a real input
    // event, so onChange receives a genuine ChangeEvent (name, target...).
    const handleClear = () => {
      const el = inputRef.current;
      if (el) {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
        setter?.call(el, "");
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.focus();
      }
      onClear?.();
    };

    const inputClasses = `
    w-full
    font-medium
    placeholder-default-500
    transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-offset-0
    disabled:opacity-50 disabled:cursor-not-allowed
    read-only:cursor-default
    ${sizeClasses[size].input}
    ${variant !== "underlined" ? radiusClasses[radius] : ""}
    ${colorClasses[currentColor][variant]}
    ${focusRingClasses[currentColor]}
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
          <label htmlFor={inputId} className={`${labelClasses} ${classNames?.label ?? ""}`}>
            {label}
          </label>
        )}

        <div className={`relative flex items-center ${classNames?.inputWrapper ?? ""}`}>
          {startContent && (
            <div
              className={`absolute left-3 flex items-center justify-center ${sizeClasses[size].content} text-default-500 pointer-events-none z-10 ${classNames?.startContent ?? ""}`}
            >
              {startContent}
            </div>
          )}

          <input
            ref={inputRef}
            id={inputId}
            type={passwordToggle && revealed ? "text" : type}
            maxLength={maxLength}
            value={currentValue}
            onChange={handleChange}
            aria-invalid={isInvalid || undefined}
            aria-describedby={description || showError ? helperId : undefined}
            disabled={isDisabled}
            readOnly={isReadOnly}
            required={isRequired}
            className={`sb 
            ${inputClasses}
            ${startContent ? sizeClasses[size].startPadding : ""}
            ${endContent || canClear || passwordToggle ? sizeClasses[size].endPadding : ""}
            ${classNames?.input ?? ""}
          `
              .replace(/\s+/g, " ")
              .trim()}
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

          {(endContent || canClear || passwordToggle) && (
            <div className="absolute right-3 flex items-center justify-center gap-1 z-10">
              {canClear && (
                <button
                  type="button"
                  aria-label="Clear"
                  onClick={handleClear}
                  className={`sb ${sizeClasses[size].content} text-default-400 hover:text-default-600 transition-colors p-0.5 rounded flex items-center justify-center ${classNames?.clearButton ?? ""}`}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              )}
              {passwordToggle && (
                <button
                  type="button"
                  aria-label={revealed ? "Hide password" : "Show password"}
                  aria-pressed={revealed}
                  aria-controls={inputId}
                  onClick={() => setRevealed((r) => !r)}
                  className={`sb ${sizeClasses[size].content} text-default-400 hover:text-default-600 transition-colors p-0.5 rounded flex items-center justify-center ${classNames?.passwordToggle ?? ""}`}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                    {revealed && <line x1="3" y1="3" x2="21" y2="21" />}
                  </svg>
                </button>
              )}
              {endContent && (
                <div
                  className={`${sizeClasses[size].content} text-default-500 flex items-center justify-center ${classNames?.endContent ?? ""}`}
                >
                  {endContent}
                </div>
              )}
            </div>
          )}
        </div>

        {(description || showError || showCounter) && (
          <div className={`flex justify-between gap-2 ${sizeClasses[size].description}`}>
            <div
              id={helperId}
              className={`${showError ? "text-danger-600" : "text-default-500"} ${classNames?.helper ?? ""}`}
            >
              {showError ? errorMessage : description}
            </div>
            {showCounter && (
              <div
                className={`shrink-0 tabular-nums ${charCount >= maxLength ? "text-danger-600" : "text-default-500"} ${classNames?.counter ?? ""}`}
              >
                {charCount}/{maxLength}
              </div>
            )}
          </div>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
