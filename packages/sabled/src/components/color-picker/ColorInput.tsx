import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { useFieldError } from "../form/context";
import { PickerField } from "../../utils/picker";
import type { FieldBaseProps } from "../../utils/field";
import ColorPicker from "./ColorPicker";
import { t, useWords } from "../../utils/locale";

export interface ColorInputProps extends FieldBaseProps {
  classNames?: Partial<
    Record<
      "wrapper" | "swatch" | "value" | "base" | "label" | "helper" | "trigger" | "panel",
      string
    >
  >;
  styles?: Partial<
    Record<
      "wrapper" | "swatch" | "value" | "base" | "label" | "helper" | "trigger" | "panel",
      React.CSSProperties
    >
  >;

  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (hex: string | null) => void;
  alpha?: boolean;
  swatches?: string[];
  placeholder?: string;
  clearable?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  name?: string;
  id?: string;
  className?: string;
}

/** A field that shows a colour and opens a ColorPicker. */
const ColorInput = forwardRef<HTMLDivElement, ColorInputProps>(
  (
    {
      classNames,
      styles,
      value,
      defaultValue = null,
      onValueChange,
      alpha = false,
      swatches,
      placeholder = t("Pick a colour"),
      clearable = false,
      open: openProp,
      onOpenChange,
      name,
      ...field
    },
    ref,
  ) => {
    useWords();
    const [val, setVal] = useControllable(value, defaultValue, onValueChange);
    const [innerOpen, setInnerOpen] = useState(false);
    const open = openProp ?? innerOpen;
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);
    const form = useFieldError(name, field.errorMessage, undefined, value);
    return (
      <div
        ref={root}
        className={merge(
          cx(field.fullWidth === false ? "inline-block" : "w-full"),
          classNames?.wrapper,
        )}
        style={styles?.wrapper}
      >
        <PickerField
          onFormReset={() => setVal(defaultValue)}
          {...field}
          invalid={field.invalid || !!form.error}
          errorMessage={form.error ?? field.errorMessage}
          open={open}
          onOpenChange={(o) => {
            setInnerOpen(o);
            onOpenChange?.(o);
          }}
          popup="dialog"
          icon={
            <span
              aria-hidden
              className={merge(
                "block size-5 rounded-md border border-foreground/15",
                classNames?.swatch,
              )}
              style={{ background: val ?? "transparent", ...styles?.swatch }}
            />
          }
          display={
            <span className={merge("font-mono uppercase", classNames?.value)} style={styles?.value}>
              {val}
            </span>
          }
          hasValue={!!val}
          placeholder={placeholder}
          onClear={clearable ? () => setVal(null) : undefined}
          name={name}
          formValue={val ?? undefined}
          panelLabel={t("Choose colour")}
          panelClassName="p-3"
          classNames={classNames}
          styles={styles}
        >
          <ColorPicker
            value={val ?? "#6366f1"}
            onValueChange={(h) => {
              form.clear();
              setVal(h);
            }}
            alpha={alpha}
            swatches={swatches}
          />
        </PickerField>
      </div>
    );
  },
);
ColorInput.displayName = "ColorInput";
export default ColorInput;
