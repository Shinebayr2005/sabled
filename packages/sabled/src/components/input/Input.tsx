import "../../styles/base.css";
import "./styles.css";
import { fullWidthClass } from "../../utils/cx";
import React, { forwardRef, useId, useImperativeHandle, useRef, useState } from "react";
import { useFormField } from "../form/context";
import { fieldClasses, fieldRing } from "../../utils/fieldStyles";
import { useAdornmentPadding } from "../../hooks/useAdornmentPadding";
import { renamed, renamedValue } from "../../utils/deprecate";
import { FIELD_RENAMES } from "../../utils/renames";

export type InputVariant = "filled" | "faded" | "outlined" | "underlined" | "borderless";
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
    const startRef = useRef<HTMLDivElement>(null);
    const endRef = useRef<HTMLDivElement>(null);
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
        input: "py-1.5 text-sm min-h-8",
        startEdge: "pl-3",
        endEdge: "pr-3",
        label: "text-xs",
        description: "text-xs mt-1",
        content: "text-sm",
        startPadding: "pl-9",
        endPadding: "pr-9",
      },
      md: {
        input: "py-2 text-sm min-h-10",
        startEdge: "pl-3",
        endEdge: "pr-3",
        label: "text-sm",
        description: "text-sm mt-1.5",
        content: "text-sm",
        startPadding: "pl-10",
        endPadding: "pr-10",
      },
      lg: {
        input: "py-3 text-base min-h-12",
        startEdge: "pl-4",
        endEdge: "pr-4",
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
    focus:outline-none
    ${variant === "underlined" ? "" : fieldRing[currentColor]}
    disabled:opacity-50 disabled:cursor-not-allowed
    read-only:cursor-default
    ${sizeClasses[size].input}
    ${variant !== "underlined" ? radiusClasses[radius] : ""}
    ${fieldClasses(currentColor, variant, focused)}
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

    useAdornmentPadding(inputRef, startRef, endRef, [
      Boolean(startContent),
      Boolean(endContent || canClear || passwordToggle),
    ]);

    return (
      <div
        className={`sb ${fullWidthClass(fullWidth, className, classNames?.base)} ${className} ${classNames?.base ?? ""}`}
      >
        {label && (
          <label htmlFor={inputId} className={`${labelClasses} ${classNames?.label ?? ""}`}>
            {label}
          </label>
        )}

        <div className={`relative flex items-center ${classNames?.inputWrapper ?? ""}`}>
          {startContent && (
            <div
              ref={startRef}
              className={`absolute left-3 flex items-center justify-center ${sizeClasses[size].content} text-default-600 pointer-events-none z-10 ${classNames?.startContent ?? ""}`}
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
            className={`sb [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none
            ${inputClasses}
            ${startContent ? sizeClasses[size].startPadding : sizeClasses[size].startEdge}
            ${endContent || canClear || passwordToggle ? sizeClasses[size].endPadding : sizeClasses[size].endEdge}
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
            <div
              ref={endRef}
              className="absolute right-3 flex items-center justify-center gap-1 z-10"
            >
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
                  className={`${sizeClasses[size].content} text-default-600 flex items-center justify-center ${classNames?.endContent ?? ""}`}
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
