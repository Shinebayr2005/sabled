import "../../styles/base.css";
import "../../styles/required.css";
import "./styles.css";
import React, { forwardRef, useId } from "react";
import { useFieldError } from "../form/context";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { CheckboxGroupContext } from "./context";
import Checkbox from "./Checkbox";
import type { SbColor, SbSize } from "../../utils/props";

/** Inner parts of CheckboxGroup that `classNames` can style. */
export type CheckboxGroupSlot = "base" | "label" | "wrapper" | "description" | "errorMessage";

export interface CheckboxGroupProps {
  /** `<Checkbox value="…">` elements. */
  children?: React.ReactNode;
  /** Render checkboxes from data instead of children (antd style). Strings use the same text as value and label. */
  options?: Array<string | CheckboxGroupOption>;
  /** Same as `onChange`; matches the other form components. */
  onValueChange?: (value: string[]) => void;
  /** Controlled list of checked values. */
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Form name shared by every checkbox (one entry per checked box is submitted). */
  name?: string;
  label?: React.ReactNode;
  /** Names the group for screen readers when it has no visible `label`. */
  "aria-label"?: string;
  description?: React.ReactNode;
  errorMessage?: React.ReactNode;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  orientation?: "horizontal" | "vertical";
  color?: SbColor;
  size?: SbSize;
  /** Drawn in place of the check mark in every checkbox. */
  icon?: React.ReactNode;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<CheckboxGroupSlot, string>>;
  styles?: Partial<Record<CheckboxGroupSlot, React.CSSProperties>>;
}

/** An item of CheckboxGroup's `options` list. */
export interface CheckboxGroupOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

/** Several checkboxes for one question, whose value is the list of checked options. */
const CheckboxGroup = forwardRef<HTMLDivElement, CheckboxGroupProps>(function CheckboxGroup(
  {
    children,
    value,
    defaultValue = [],
    onChange,
    onValueChange,
    options,
    name,
    label,
    "aria-label": ariaLabel,
    description,
    errorMessage: errorMessageProp,
    invalid: isInvalidProp = false,
    disabled: isDisabled = false,
    required: isRequired = false,
    orientation = "vertical",
    color,
    size,
    icon,
    className,
    classNames,
    styles,
  },
  ref,
) {
  const field = useFieldError(name, errorMessageProp, undefined, value);
  const isInvalid = isInvalidProp || !!field.error;
  const errorMessage = field.error ?? errorMessageProp;
  const [current, setCurrent] = useControllable(value, defaultValue, (next: string[]) => {
    onChange?.(next);
    if (onChange !== onValueChange) onValueChange?.(next);
  });
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const showError = isInvalid && !!errorMessage;
  const describedBy =
    [description ? descriptionId : "", showError ? errorId : ""].filter(Boolean).join(" ") ||
    undefined;

  const toggle = (v: string, checked: boolean) => {
    const next = checked ? [...current.filter((x) => x !== v), v] : current.filter((x) => x !== v);
    field.clear();
    setCurrent(next);
  };

  return (
    <CheckboxGroupContext.Provider
      value={{ value: current, toggle, name, color, size, icon, isDisabled, isInvalid }}
    >
      <div
        ref={ref}
        role="group"
        aria-label={label ? undefined : ariaLabel}
        aria-labelledby={label ? labelId : undefined}
        aria-describedby={describedBy}
        className={merge("sb flex flex-col gap-1", className, classNames?.base)}
        style={styles?.base}
      >
        {label && (
          <span
            id={labelId}
            className={merge(
              cx(
                "text-sm font-medium",
                isInvalid ? "text-danger-600" : "text-default-700",
                isRequired && "sb-required",
              ),
              classNames?.label,
            )}
            style={styles?.label}
          >
            {label}
          </span>
        )}
        {description && (
          <span
            id={descriptionId}
            className={merge("text-tiny text-default-500", classNames?.description)}
            style={styles?.description}
          >
            {description}
          </span>
        )}
        <div
          className={merge(
            cx(
              "mt-1.5 flex",
              orientation === "horizontal"
                ? "flex-row flex-wrap gap-x-6 gap-y-2"
                : "flex-col gap-2",
            ),
            classNames?.wrapper,
          )}
          style={styles?.wrapper}
        >
          {options?.map((option) => {
            const o = typeof option === "string" ? { value: option, label: option } : option;
            return (
              <Checkbox key={o.value} value={o.value} disabled={!!o.disabled}>
                {o.label}
              </Checkbox>
            );
          })}
          {children}
        </div>
        {showError && (
          <span
            id={errorId}
            className={merge("mt-1 text-tiny text-danger-600", classNames?.errorMessage)}
            style={styles?.errorMessage}
          >
            {errorMessage}
          </span>
        )}
      </div>
    </CheckboxGroupContext.Provider>
  );
});

CheckboxGroup.displayName = "CheckboxGroup";

export default CheckboxGroup;
