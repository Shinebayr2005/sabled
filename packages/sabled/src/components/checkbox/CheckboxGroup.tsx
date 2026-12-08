import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId } from "react";
import { useFormField } from "../form/context";
import { cx } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { CheckboxGroupContext } from "./context";
import Checkbox from "./Checkbox";
import type { SbColor, SbSize } from "../../utils/props";
import { itemDisabled, renamed } from "../../utils/deprecate";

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
  description?: React.ReactNode;
  errorMessage?: React.ReactNode;
  invalid?: boolean;
  /** @deprecated Use `invalid`. Removed in 1.0. */
  isInvalid?: boolean;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  required?: boolean;
  /** @deprecated Use `required`. Removed in 1.0. */
  isRequired?: boolean;
  orientation?: "horizontal" | "vertical";
  color?: SbColor;
  size?: SbSize;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<CheckboxGroupSlot, string>>;
}

/** An item of CheckboxGroup's `options` list. */
export interface CheckboxGroupOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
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
    description,
    errorMessage: errorMessageProp,
    invalid: rawIsInvalidProp = false,
    isInvalid: legacyIsInvalid,
    disabled: rawIsDisabled = false,
    isDisabled: legacyIsDisabled,
    required: rawIsRequired = false,
    isRequired: legacyIsRequired,
    orientation = "vertical",
    color,
    size,
    className,
    classNames,
  },
  ref,
) {
  const isInvalidProp = renamed(
    "CheckboxGroup",
    "isInvalid",
    "invalid",
    legacyIsInvalid,
    rawIsInvalidProp,
  );
  const isDisabled = renamed(
    "CheckboxGroup",
    "isDisabled",
    "disabled",
    legacyIsDisabled,
    rawIsDisabled,
  );
  const isRequired = renamed(
    "CheckboxGroup",
    "isRequired",
    "required",
    legacyIsRequired,
    rawIsRequired,
  );
  const field = useFormField(name);
  const isInvalid = isInvalidProp || !!field.error;
  const errorMessage = field.error ?? errorMessageProp;
  const [current, setCurrent] = useControllable(value, defaultValue, (next: string[]) => {
    onChange?.(next);
    onValueChange?.(next);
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
      value={{ value: current, toggle, name, color, size, isDisabled, isInvalid }}
    >
      <div
        ref={ref}
        role="group"
        aria-labelledby={label ? labelId : undefined}
        aria-describedby={describedBy}
        className={cx("sb flex flex-col gap-1", className, classNames?.base)}
      >
        {label && (
          <span
            id={labelId}
            className={cx(
              "text-sm font-medium",
              isInvalid ? "text-danger-600" : "text-default-700",
              isRequired && "after:ml-1 after:text-danger-500 after:content-['*']",
              classNames?.label,
            )}
          >
            {label}
          </span>
        )}
        {description && (
          <span
            id={descriptionId}
            className={cx("text-tiny text-default-500", classNames?.description)}
          >
            {description}
          </span>
        )}
        <div
          className={cx(
            "mt-1.5 flex",
            orientation === "horizontal" ? "flex-row flex-wrap gap-x-6 gap-y-2" : "flex-col gap-2",
            classNames?.wrapper,
          )}
        >
          {options?.map((option) => {
            const o = typeof option === "string" ? { value: option, label: option } : option;
            return (
              <Checkbox key={o.value} value={o.value} disabled={itemDisabled("CheckboxGroup", o)}>
                {o.label}
              </Checkbox>
            );
          })}
          {children}
        </div>
        {showError && (
          <span
            id={errorId}
            className={cx("mt-1 text-tiny text-danger-600", classNames?.errorMessage)}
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
