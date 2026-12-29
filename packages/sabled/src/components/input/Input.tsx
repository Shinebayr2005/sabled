import { merge } from "../../utils/cx";
import { describedBy } from "../../utils/describedBy";
import "../../styles/base.css";
import "../../styles/required.css";
import "../../styles/shake.css";
import "../field-base/styles.css";
import "./styles.css";
import React, { forwardRef, useId, useImperativeHandle, useRef, useState } from "react";
import { useFieldError } from "../form/context";
import { useNativeInvalid } from "../../utils/nativeInvalid";
import { fieldClasses } from "../../utils/fieldStyles";
import { useAdornmentPadding } from "../../hooks/useAdornmentPadding";
import { t, useWords } from "../../utils/locale";

export type InputVariant = "filled" | "faded" | "outlined" | "underlined" | "borderless";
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
  variant?: InputVariant;
  size?: InputSize;
  color?: InputColor;
  radius?: InputRadius;
  label?: string;
  description?: string;
  errorMessage?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  startContent?: React.ReactNode;
  endContent?: React.ReactNode;
  fullWidth?: boolean;
  clearable?: boolean;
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
  styles?: Partial<Record<InputSlot, React.CSSProperties>>;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant = "filled",
      size = "md",
      color = "default",
      radius = "md",
      label,
      description,
      errorMessage: errorMessageProp,
      invalid: isInvalidProp = false,
      required: isRequired = false,
      disabled: isDisabled = false,
      readOnly: isReadOnly = false,
      startContent,
      endContent,
      fullWidth = false,
      clearable: clearableProp = false,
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
      styles,
      onFocus,
      onBlur,
      id,
      ...props
    },
    ref,
  ) => {
    useWords();
    // inside a <Form>, the form can mark this field invalid by its name
    const inputRef = useRef<HTMLInputElement>(null);
    const native = useNativeInvalid(inputRef);
    const field = useFieldError(props.name, errorMessageProp, native, value);
    const isInvalid = isInvalidProp || !!field.error;
    const errorMessage = field.error ?? errorMessageProp;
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
        startEdge: "ps-3",
        endEdge: "pe-3",
        label: "text-xs",
        description: "text-xs mt-1",
        content: "text-sm",
        startPadding: "ps-9",
        endPadding: "pe-9",
      },
      md: {
        input: "py-2 text-sm min-h-10",
        startEdge: "ps-3",
        endEdge: "pe-3",
        label: "text-sm",
        description: "text-sm mt-1.5",
        content: "text-sm",
        startPadding: "ps-10",
        endPadding: "pe-10",
      },
      lg: {
        input: "py-3 text-base min-h-12",
        startEdge: "ps-4",
        endEdge: "pe-4",
        label: "text-base",
        description: "text-sm mt-2",
        content: "text-base",
        startPadding: "ps-12",
        endPadding: "pe-12",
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

    const action =
      "sb sb-press sb-press-sm text-default-600 hover:text-foreground min-h-6 min-w-6 p-0.5 rounded flex items-center justify-center focus-visible:outline-2 focus-visible:outline-focus pointer-coarse:min-h-8! pointer-coarse:min-w-8!";

    const inputClasses = `
    w-full
    placeholder-default-500
    transition-[background-color,color] duration-150
    focus:outline-none
    sb-field-focus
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
    ${isRequired ? "sb-required" : ""}
  `
      .replace(/\s+/g, " ")
      .trim();

    useAdornmentPadding(inputRef, startRef, endRef, [
      Boolean(startContent),
      Boolean(endContent || canClear || passwordToggle),
      props.style,
      styles?.input,
    ]);

    return (
      <div
        className={merge(`sb ${fullWidth ? "w-full" : ""}`, className, classNames?.base)}
        style={styles?.base}
      >
        {label && (
          <label
            htmlFor={inputId}
            className={merge(labelClasses, classNames?.label)}
            style={styles?.label}
          >
            {label}
          </label>
        )}

        <div
          className={merge("relative flex items-center", classNames?.inputWrapper)}
          style={styles?.inputWrapper}
        >
          {startContent && (
            <div
              ref={startRef}
              className={merge(
                `absolute start-3 flex items-center justify-center ${sizeClasses[size].content} text-default-600 pointer-events-none z-10`,
                classNames?.startContent,
              )}
              style={styles?.startContent}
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
            // Firefox calls an empty required field invalid unless told otherwise
            aria-invalid={isInvalid || (isRequired ? false : undefined)}
            disabled={isDisabled}
            readOnly={isReadOnly}
            required={isRequired}
            className={merge(
              `sb [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none
            ${inputClasses}
            ${startContent ? sizeClasses[size].startPadding : sizeClasses[size].startEdge}
            ${endContent || canClear || passwordToggle ? sizeClasses[size].endPadding : sizeClasses[size].endEdge}`,
              classNames?.input,
            )
              .replace(/\s+/g, " ")
              .trim()}
            {...props}
            aria-describedby={describedBy(
              props["aria-describedby"],
              description || showError ? helperId : undefined,
            )}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            style={styles?.input ? { ...props.style, ...styles?.input } : props.style}
          />

          {(endContent || canClear || passwordToggle) && (
            <div
              ref={endRef}
              className="absolute end-3 flex items-center justify-center gap-1 z-10"
            >
              {canClear && (
                <button
                  type="button"
                  aria-label={t("Clear")}
                  onClick={handleClear}
                  className={merge(
                    `${action} ${sizeClasses[size].content}`,
                    classNames?.clearButton,
                  )}
                  style={styles?.clearButton}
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
                  aria-label={revealed ? t("Hide password") : t("Show password")}
                  aria-pressed={revealed}
                  aria-controls={inputId}
                  onClick={() => setRevealed((r) => !r)}
                  className={merge(
                    `${action} ${sizeClasses[size].content}`,
                    classNames?.passwordToggle,
                  )}
                  style={styles?.passwordToggle}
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
                  className={merge(
                    `${sizeClasses[size].content} text-default-600 flex items-center justify-center`,
                    classNames?.endContent,
                  )}
                  style={styles?.endContent}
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
              className={merge(
                `min-w-0 ${showError ? "text-danger-600" : "text-default-500"}`,
                classNames?.helper,
              )}
              style={styles?.helper}
            >
              {showError ? errorMessage : description}
            </div>
            {showCounter && (
              <div
                className={merge(
                  `shrink-0 tabular-nums ${charCount >= maxLength ? "text-danger-600" : "text-default-500"}`,
                  classNames?.counter,
                )}
                style={styles?.counter}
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
