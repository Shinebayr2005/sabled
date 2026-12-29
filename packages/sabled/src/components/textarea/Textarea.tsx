import { merge } from "../../utils/cx";
import { describedBy } from "../../utils/describedBy";
import "../../styles/base.css";
import "../../styles/required.css";
import "../../styles/shake.css";
import "../field-base/styles.css";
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
import { useFieldError } from "../form/context";
import { useNativeInvalid } from "../../utils/nativeInvalid";
import { fieldClasses } from "../../utils/fieldStyles";
import { t, useWords } from "../../utils/locale";

export type TextareaVariant = "filled" | "faded" | "outlined" | "underlined" | "borderless";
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
  variant?: TextareaVariant;
  size?: TextareaSize;
  color?: TextareaColor;
  radius?: TextareaRadius;
  label?: React.ReactNode;
  description?: React.ReactNode;
  errorMessage?: React.ReactNode;
  /** Show a button that empties the field. */
  clearable?: boolean;
  /** Called after the clear button empties the field. */
  onClear?: () => void;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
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
  styles?: Partial<Record<TextareaSlot, React.CSSProperties>>;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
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
      clearable: isClearable = false,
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
    const innerRef = useRef<HTMLTextAreaElement>(null);
    const native = useNativeInvalid(innerRef);
    const field = useFieldError(props.name, errorMessageProp, native, value);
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
        textarea: "ps-3 py-2 text-sm min-h-[60px]",
        endEdge: "pe-3",
        label: "text-xs",
        description: "text-xs mt-1",
      },
      md: {
        textarea: "ps-3 py-2.5 text-sm min-h-[80px]",
        endEdge: "pe-3",
        label: "text-sm",
        description: "text-sm mt-1.5",
      },
      lg: {
        textarea: "ps-4 py-3 text-base min-h-[100px]",
        endEdge: "pe-4",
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
    placeholder-default-500
    transition-[color,background-color,border-color,box-shadow] duration-200
    focus:outline-none
    sb-field-focus
    disabled:opacity-50 disabled:cursor-not-allowed
    read-only:cursor-default
    ${sizeClasses[size].textarea}
    ${variant !== "underlined" ? radiusClasses[radius] : ""}
    ${fieldClasses(currentColor, variant, focused)}
    ${resizeClasses[resize]}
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

    return (
      <div
        className={merge(`sb ${fullWidth ? "w-full" : ""}`, className, classNames?.base)}
        style={styles?.base}
      >
        {label && (
          <label
            htmlFor={textareaId}
            className={merge(labelClasses, classNames?.label)}
            style={styles?.label}
          >
            {label}
          </label>
        )}

        <div className="relative">
          <textarea
            ref={innerRef}
            id={textareaId}
            value={currentValue}
            onChange={handleChange}
            // Firefox calls an empty required field invalid unless told otherwise
            aria-invalid={isInvalid || (isRequired ? false : undefined)}
            disabled={isDisabled}
            readOnly={isReadOnly}
            required={isRequired}
            rows={minRows}
            maxLength={maxLength}
            className={merge(
              `sb ${textareaClasses} ${showClear || isClearable ? "pe-9" : sizeClasses[size].endEdge}`,
              classNames?.textarea,
            )}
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
            style={styles?.textarea ? { ...props.style, ...styles?.textarea } : props.style}
          />
          {showClear && (
            <button
              type="button"
              aria-label={t("Clear")}
              onClick={clear}
              className={merge(
                "sb sb-touch absolute end-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-default-500 hover:bg-default-100 hover:text-default-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                classNames?.clearButton,
              )}
              style={styles?.clearButton}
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
            className={merge(
              `min-w-0 ${sizeClasses[size].description} ${showError ? "text-danger-600" : "text-default-500"}`,
              classNames?.helper,
            )}
            style={styles?.helper}
          >
            {showError ? errorMessage : description}
          </div>
          {showCharCount && maxLength && (
            <div
              className={merge(
                `text-sm ${charCount > maxLength * 0.9 ? "text-danger-500" : "text-default-500"}`,
                classNames?.counter,
              )}
              style={styles?.counter}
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
