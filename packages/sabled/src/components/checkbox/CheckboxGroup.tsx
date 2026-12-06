import "../../styles/base.css";
import "./styles.css";
import React, { useId } from "react";
import { useFormField } from "../form/context";
import { cx } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { CheckboxGroupContext } from "./context";
import type { SbColor, SbSize } from "../../utils/props";

/** Inner parts of CheckboxGroup that `classNames` can style. */
export type CheckboxGroupSlot = "base" | "label" | "wrapper" | "description" | "errorMessage";

export interface CheckboxGroupProps {
  /** `<Checkbox value="…">` elements. */
  children: React.ReactNode;
  /** Controlled list of checked values. */
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Form name shared by every checkbox (one entry per checked box is submitted). */
  name?: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  errorMessage?: React.ReactNode;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isRequired?: boolean;
  orientation?: "horizontal" | "vertical";
  color?: SbColor;
  size?: SbSize;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<CheckboxGroupSlot, string>>;
}

/** Several checkboxes for one question, whose value is the list of checked options. */
const CheckboxGroup: React.FC<CheckboxGroupProps> = ({
  children,
  value,
  defaultValue = [],
  onChange,
  name,
  label,
  description,
  errorMessage: errorMessageProp,
  isInvalid: isInvalidProp = false,
  isDisabled = false,
  isRequired = false,
  orientation = "vertical",
  color,
  size,
  className,
  classNames,
}) => {
  const field = useFormField(name);
  const isInvalid = isInvalidProp || !!field.error;
  const errorMessage = field.error ?? errorMessageProp;
  const [current, setCurrent] = useControllable(value, defaultValue, onChange);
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
};

export default CheckboxGroup;
