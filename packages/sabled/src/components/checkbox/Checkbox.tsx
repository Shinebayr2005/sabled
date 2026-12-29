import { merge } from "../../utils/cx";
import { describedBy } from "../../utils/describedBy";
import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef } from "react";
import { useCheckboxGroup } from "./context";
import { useFieldError } from "../form/context";
import { type SbColor, type SbSize } from "../../utils/props";

export type CheckboxSize = SbSize;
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
  /** Drawn in place of the check mark. It fills the box and takes its color. */
  icon?: React.ReactNode;
  /** Drawn in place of the dash while `indeterminate`. */
  indeterminateIcon?: React.ReactNode;
  /** Marks the checkbox as invalid: red styling and `aria-invalid`. */
  invalid?: boolean;
  disabled?: boolean;
  /** Called with the new checked state (simpler than onChange's event). */
  onValueChange?: (checked: boolean) => void;
  /** Extra classes for inner parts (`className` styles the input itself). */
  classNames?: Partial<Record<CheckboxSlot, string>>;
  styles?: Partial<Record<CheckboxSlot, React.CSSProperties>>;
  /** Help text under the label. */
  description?: React.ReactNode;
  /** Shown under the label when `invalid`. */
  errorMessage?: React.ReactNode;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      size: sizeOwn,
      color: colorOwn,
      label: labelProp,
      children,
      indeterminate = false,
      icon: iconOwn,
      indeterminateIcon,
      invalid: isInvalid = false,
      disabled: isDisabled = false,
      description,
      errorMessage: errorMessageProp,
      onValueChange,
      onChange,
      classNames,
      styles,
      className = "",
      checked: checkedOwn,
      name,
      id,
      ...props
    },
    ref,
  ) => {
    const helperText = description;
    const errorText = errorMessageProp;
    const label = labelProp ?? children;
    // inside a CheckboxGroup, the group owns checked state, name and look
    const group = useCheckboxGroup();
    const own = props.value === undefined ? undefined : String(props.value);
    const checked = group && own !== undefined ? group.value.includes(own) : checkedOwn;
    const color = colorOwn ?? group?.color ?? "primary";
    const icon = iconOwn ?? group?.icon;
    const size = sizeOwn ?? group?.size ?? "md";
    // on its own inside a <Form> (e.g. "I accept the terms"), it shows its own error
    const innerRef = useRef<HTMLInputElement>(null);
    const field = useFieldError(group ? undefined : name, errorText, undefined, checked);
    const error = isInvalid || !!group?.isInvalid || !!field.error;
    const disabled = isDisabled || !!group?.isDisabled;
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

    // Align helper text with the label beside the box.
    const [box, text, indent] = {
      sm: ["size-4 rounded", "text-sm", "ms-6"],
      md: ["size-5 rounded-md", "text-sm", "ms-7"],
      lg: ["size-6 rounded-md", "text-base", "ms-8"],
    }[size];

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

    const ownMark = `pointer-events-none absolute inset-0 m-auto flex size-[70%] items-center justify-center text-xs leading-none [&>svg]:size-full ${mark[tone]}`;

    const helperColor = error ? "text-danger-600" : "text-default-500";

    return (
      <div className={merge("sb flex flex-col", classNames?.base)} style={styles?.base}>
        <div className="flex items-center gap-2">
          <span className="sb-checkbox relative inline-flex shrink-0">
            <input
              ref={innerRef}
              id={inputId}
              type="checkbox"
              className={merge(
                `sb peer m-0 appearance-none border-2 bg-transparent transition-[background-color,border-color,box-shadow,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sb-press sb-press-sm [--sb-touch:36px]
              ${box}
              ${error ? "border-danger" : "border-default-300 hover:border-default-400"}
              ${fill[tone]}
              ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`,
                className,
                classNames?.input,
              )}
              disabled={disabled}
              checked={checked}
              aria-invalid={error || undefined}
              name={group?.name ?? name}
              onChange={(e) => {
                field.clear();
                if (group && own !== undefined) group.toggle(own, e.target.checked);
                onChange?.(e);
                onValueChange?.(e.target.checked);
              }}
              {...props}
              aria-describedby={describedBy(
                props["aria-describedby"],
                helper ? helperId : undefined,
              )}
              style={styles?.input ? { ...props.style, ...styles?.input } : props.style}
            />
            {/* the tick draws itself in (styles.css); the dash shows when indeterminate */}
            {icon ? (
              <span aria-hidden className={`sb-checkbox-icon ${ownMark}`}>
                {icon}
              </span>
            ) : (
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
            )}
            {indeterminateIcon ? (
              <span aria-hidden className={`sb-checkbox-dash ${ownMark}`}>
                {indeterminateIcon}
              </span>
            ) : (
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
            )}
          </span>

          {label && (
            <label
              htmlFor={inputId}
              className={merge(
                `min-w-0 ${text} font-medium select-none
                ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
                ${error ? "text-danger-600" : "text-default-700"}`,
                classNames?.label,
              )}
              style={styles?.label}
            >
              {label}
            </label>
          )}
        </div>

        {helper && (
          <p
            id={helperId}
            className={merge(
              `sb mt-1 text-sm ${helperColor} ${label ? indent : ""}`,
              classNames?.helper,
            )}
            style={styles?.helper}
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
