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

    const box = {
      small: "size-4 rounded",
      medium: "size-5 rounded-md",
      large: "size-6 rounded-md",
    }[size];
    const text = { small: "text-sm", medium: "text-sm", large: "text-base" }[size];
    // the label sits beside the box; helper text lines up under the label
    const indent = { small: "ms-6", medium: "ms-7", large: "ms-8" }[size];

    // filled box once checked (or indeterminate), with the mark drawn on top
    const tone = error ? "danger" : color;
    const fill: Record<string, string> = {
      default:
        "checked:border-default-800 checked:bg-default-800 indeterminate:border-default-800 indeterminate:bg-default-800",
      primary:
        "checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary",
      secondary:
        "checked:border-secondary checked:bg-secondary indeterminate:border-secondary indeterminate:bg-secondary",
      success:
        "checked:border-success checked:bg-success indeterminate:border-success indeterminate:bg-success",
      warning:
        "checked:border-warning checked:bg-warning indeterminate:border-warning indeterminate:bg-warning",
      danger:
        "checked:border-danger checked:bg-danger indeterminate:border-danger indeterminate:bg-danger",
    };
    const mark: Record<string, string> = {
      default: "text-default-50",
      primary: "text-primary-foreground",
      secondary: "text-secondary-foreground",
      success: "text-success-foreground",
      warning: "text-warning-foreground",
      danger: "text-danger-foreground",
    };

    const helperColor = error ? "text-danger-600" : "text-default-500";

    return (
      <div className={`sb flex flex-col ${classNames?.base ?? ""}`}>
        <div className="flex items-center gap-2">
          <span className="sb-checkbox relative inline-flex shrink-0">
            <input
              ref={innerRef}
              id={inputId}
              type="checkbox"
              className={`sb peer m-0 appearance-none border-2 bg-transparent outline-none transition-[background-color,border-color,box-shadow,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sb-press sb-press-sm
              ${box}
              ${error ? "border-danger" : "border-default-300 hover:border-default-400"}
              ${fill[tone]}
              ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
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
            {/* the tick draws itself in (styles.css); the dash shows when indeterminate */}
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`sb-checkbox-tick pointer-events-none absolute inset-0 m-auto size-[70%] ${mark[tone]}`}
            >
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              className={`sb-checkbox-dash pointer-events-none absolute inset-0 m-auto size-[70%] ${mark[tone]}`}
            >
              <path d="M4 8h8" />
            </svg>
          </span>

          {label && (
            <label
              htmlFor={inputId}
              className={`
                ${text} font-medium select-none
                ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
                ${error ? "text-danger-600" : "text-default-700"}
                ${classNames?.label ?? ""}
              `}
            >
              {label}
            </label>
          )}
        </div>

        {helper && (
          <p
            id={helperId}
            className={`sb mt-1 text-sm ${helperColor} ${label ? indent : ""} ${classNames?.helper ?? ""}`}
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
