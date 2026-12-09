import "../../styles/base.css";
import "./styles.css";
import React, {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useFormField } from "../form/context";
import { renamed, renamedValue } from "../../utils/deprecate";
import { FIELD_RENAMES } from "../../utils/renames";

export type TextareaVariant = "filled" | "faded" | "outlined" | "underlined";
/** Old TextareaVariant values, accepted until 1.0. */
type LegacyTextareaVariant = "flat" | "bordered";
export type TextareaSize = "sm" | "md" | "lg";
export type TextareaColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";
export type TextareaRadius = "none" | "sm" | "md" | "lg" | "full";

// useLayoutEffect warns during server rendering; it only matters in the browser.
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Inner parts of Textarea that `classNames` can style. */
export type TextareaSlot = "base" | "label" | "textarea" | "clearButton" | "helper" | "counter";

export interface TextareaProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "size"
> {
  variant?: TextareaVariant | LegacyTextareaVariant;
  size?: TextareaSize;
  color?: TextareaColor;
  radius?: TextareaRadius;
  label?: React.ReactNode;
  description?: React.ReactNode;
  errorMessage?: React.ReactNode;
  /** Show a button that empties the field. */
  clearable?: boolean;
  /** @deprecated Use `clearable`. Removed in 1.0. */
  isClearable?: boolean;
  /** Called after the clear button empties the field. */
  onClear?: () => void;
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
      clearable: rawIsClearable = false,
      isClearable: legacyIsClearable,
      onClear,
      classNames,
      onFocus,
      onBlur,
      id,
      ...props
    },
    ref,
  ) => {
    const variant = renamedValue<TextareaVariant, LegacyTextareaVariant>(
      "Textarea",
      "variant",
      rawVariant,
      FIELD_RENAMES,
    );
    const isInvalidProp = renamed(
      "Textarea",
      "isInvalid",
      "invalid",
      legacyIsInvalid,
      rawIsInvalidProp,
    );
    const isRequired = renamed(
      "Textarea",
      "isRequired",
      "required",
      legacyIsRequired,
      rawIsRequired,
    );
    const isDisabled = renamed(
      "Textarea",
      "isDisabled",
      "disabled",
      legacyIsDisabled,
      rawIsDisabled,
    );
    const isReadOnly = renamed(
      "Textarea",
      "isReadOnly",
      "readOnly",
      legacyIsReadOnly,
      rawIsReadOnly,
    );
    const isClearable = renamed(
      "Textarea",
      "isClearable",
      "clearable",
      legacyIsClearable,
      rawIsClearable,
    );
    // inside a <Form>, the form can mark this field invalid by its name
    const field = useFormField(props.name);
    const innerRef = useRef<HTMLTextAreaElement>(null);
    useImperativeHandle(ref, () => innerRef.current as HTMLTextAreaElement);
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
        filled: `border-2 ${focused ? "bg-content1 border-default-400" : "bg-default-100 hover:bg-default-200 border-transparent"}`,
        faded: `bg-default-50 border ${focused ? "border-default-400 bg-content1" : "border-default-200"}`,
        outlined: `bg-transparent border-2 ${focused ? "border-default-400" : "border-default-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${focused ? "border-default-400" : "border-default-300"}`,
      },
      primary: {
        filled: `border-2 ${focused ? "bg-content1 border-primary" : "bg-primary/5 hover:bg-primary/10 border-transparent"}`,
        faded: `bg-primary/5 border ${focused ? "border-primary bg-content1" : "border-primary/20"}`,
        outlined: `bg-transparent border-2 ${focused ? "border-primary" : "border-primary/30"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${focused ? "border-primary" : "border-primary/30"}`,
      },
      secondary: {
        filled: `border-2 ${focused ? "bg-content1 border-secondary-500" : "bg-secondary-50 hover:bg-secondary-100 border-transparent"}`,
        faded: `bg-secondary-50 border ${focused ? "border-secondary-500 bg-content1" : "border-secondary-200"}`,
        outlined: `bg-transparent border-2 ${focused ? "border-secondary-500" : "border-secondary-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${focused ? "border-secondary-500" : "border-secondary-300"}`,
      },
      success: {
        filled: `border-2 ${focused ? "bg-content1 border-success-500" : "bg-success-50 hover:bg-success-100 border-transparent"}`,
        faded: `bg-success-50 border ${focused ? "border-success-500 bg-content1" : "border-success-200"}`,
        outlined: `bg-transparent border-2 ${focused ? "border-success-500" : "border-success-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${focused ? "border-success-500" : "border-success-300"}`,
      },
      warning: {
        filled: `border-2 ${focused ? "bg-content1 border-warning-500" : "bg-warning-50 hover:bg-warning-100 border-transparent"}`,
        faded: `bg-warning-50 border ${focused ? "border-warning-500 bg-content1" : "border-warning-200"}`,
        outlined: `bg-transparent border-2 ${focused ? "border-warning-500" : "border-warning-300"}`,
        underlined: `bg-transparent border-b-2 rounded-none ${focused ? "border-warning-500" : "border-warning-300"}`,
      },
      danger: {
        filled: `border-2 ${focused ? "bg-content1 border-danger-500" : "bg-danger-50 hover:bg-danger-100 border-transparent"}`,
        faded: `bg-danger-50 border ${focused ? "border-danger-500 bg-content1" : "border-danger-200"}`,
        outlined: `bg-transparent border-2 ${focused ? "border-danger-500" : "border-danger-300"}`,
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

    // Grow with the content between minRows and maxRows (when maxRows is set).
    useIsomorphicLayoutEffect(() => {
      const el = innerRef.current;
      if (!el || !maxRows) return;
      const cs = getComputedStyle(el);
      const line = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5 || 20;
      const extra =
        parseFloat(cs.paddingTop) +
        parseFloat(cs.paddingBottom) +
        parseFloat(cs.borderTopWidth) +
        parseFloat(cs.borderBottomWidth);
      el.style.height = "auto";
      const max = line * maxRows + extra;
      const min = line * minRows + extra;
      const next = Math.min(
        Math.max(
          el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth),
          min,
        ),
        max,
      );
      el.style.height = `${next}px`;
      el.style.overflowY = el.scrollHeight > next ? "auto" : "hidden";
    }, [currentValue, maxRows, minRows]);

    const clear = () => {
      const el = innerRef.current;
      if (el) {
        // Fire a real input event so onChange and form libraries see the change.
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
        setter?.call(el, "");
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.focus();
      }
      onClear?.();
    };
    const showClear = isClearable && !isDisabled && !isReadOnly && charCount > 0;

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

        <div className="relative">
          <textarea
            ref={innerRef}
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
            className={`sb ${textareaClasses} ${showClear || isClearable ? "pr-9" : ""} ${classNames?.textarea ?? ""}`}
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
          {showClear && (
            <button
              type="button"
              aria-label="Clear"
              onClick={clear}
              className={`sb absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-default-500 hover:bg-default-100 hover:text-default-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${classNames?.clearButton ?? ""}`}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
              </svg>
            </button>
          )}
        </div>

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
