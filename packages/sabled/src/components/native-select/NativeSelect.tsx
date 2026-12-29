import { describedBy, fieldHint } from "../../utils/describedBy";
import "../../styles/base.css";
import "../../styles/shake.css";
import "../field-base/styles.css";
import "./styles.css";
import React, { forwardRef, useId, useImperativeHandle, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useFieldError } from "../form/context";
import { useNativeInvalid } from "../../utils/nativeInvalid";
import { FieldFrame, fieldBox, type FieldBaseProps } from "../../utils/field";

export interface NativeSelectOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}
export interface NativeSelectGroup {
  group: string;
  options: (string | NativeSelectOption)[];
}

export interface NativeSelectProps
  extends
    Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size" | "color" | "multiple">,
    FieldBaseProps {
  /** Strings, objects or `{ group, options }` for an optgroup. Or pass <option> children. */
  options?: (string | NativeSelectOption | NativeSelectGroup)[];
  placeholder?: string;
  onValueChange?: (value: string) => void;
  classNames?: Partial<Record<"base" | "label" | "select" | "helper", string>>;
  styles?: Partial<Record<"base" | "label" | "select" | "helper", React.CSSProperties>>;
}

const opt = (o: string | NativeSelectOption) => {
  const x = typeof o === "string" ? { value: o, label: o } : o;
  return (
    <option key={x.value} value={x.value} disabled={x.disabled}>
      {x.label as string}
    </option>
  );
};

/**
 * Internal rendering for <Select native>.
 *
 * The browser's own select, styled like the other fields. Best on phones
 * (the system picker) and for long, simple lists; no JavaScript popup.
 */
const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(
  (
    {
      options,
      placeholder,
      label,
      description,
      errorMessage,
      invalid: invalidProp = false,
      required = false,
      disabled = false,
      size = "md",
      variant = "filled",
      color = "default",
      radius = "md",
      fullWidth = true,
      onChange,
      onValueChange,
      className,
      classNames,
      styles,
      id: idProp,
      name,
      children,
      ...props
    },
    ref,
  ) => {
    const auto = useId();
    const id = idProp ?? auto;
    const selectRef = useRef<HTMLSelectElement>(null);
    useImperativeHandle(ref, () => selectRef.current as HTMLSelectElement);
    const native = useNativeInvalid(selectRef);
    const field = useFieldError(name, errorMessage, native, props.value);
    const invalid = invalidProp || !!field.error;
    const [focused, setFocused] = useState(false);
    const helperId = `${id}-h`;
    return (
      <FieldFrame
        label={label}
        description={description}
        errorMessage={field.error ?? errorMessage}
        invalid={invalid}
        required={required}
        size={size}
        htmlFor={id}
        helperId={helperId}
        fullWidth={fullWidth}
        className={className}
        classNames={classNames}
        styles={styles}
      >
        <div
          className={cx(
            "relative",
            fieldBox({ size, variant, color, radius, focused, invalid, disabled, padded: false }),
          )}
        >
          <select
            ref={selectRef}
            id={id}
            name={name}
            disabled={disabled}
            required={required}
            aria-invalid={invalid || (required ? false : undefined)}

            onChange={(e) => {
              field.clear();
              onChange?.(e);
              onValueChange?.(e.target.value);
            }}
            className={merge(
              "sb w-full cursor-pointer appearance-none self-stretch bg-transparent ps-3 pe-9 text-foreground outline-none disabled:cursor-not-allowed",
              classNames?.select,
            )}
            {...props}
            onFocus={(e) => {
              setFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              props.onBlur?.(e);
            }}
            aria-describedby={describedBy(
              props["aria-describedby"],
              fieldHint(id, description, invalid && (field.error ?? errorMessage)),
            )}
            style={styles?.select ? { ...props.style, ...styles?.select } : props.style}
          >
            {placeholder !== undefined && (
              <option value="" disabled={required}>
                {placeholder}
              </option>
            )}
            {options?.map((o) =>
              typeof o === "object" && "group" in o ? (
                <optgroup key={o.group} label={o.group}>
                  {o.options.map(opt)}
                </optgroup>
              ) : (
                opt(o)
              ),
            )}
            {children}
          </select>
          <span className="pointer-events-none absolute end-3 text-default-500">
            <Icon name="chevronDown" size={16} />
          </span>
        </div>
      </FieldFrame>
    );
  },
);
NativeSelect.displayName = "NativeSelect";
export default NativeSelect;
