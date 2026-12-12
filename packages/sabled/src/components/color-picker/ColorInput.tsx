import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { cx } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { useFormField } from "../form/context";
import { PickerField } from "../../utils/picker";
import type { FieldBaseProps } from "../../utils/field";
import ColorPicker from "./ColorPicker";

export interface ColorInputProps extends FieldBaseProps {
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
      value,
      defaultValue = null,
      onValueChange,
      alpha = false,
      swatches,
      placeholder = "Pick a colour",
      clearable = false,
      open: openProp,
      onOpenChange,
      name,
      ...field
    },
    ref,
  ) => {
    const [val, setVal] = useControllable(value, defaultValue, onValueChange);
    const [innerOpen, setInnerOpen] = useState(false);
    const open = openProp ?? innerOpen;
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);
    const form = useFormField(name);
    return (
      <div ref={root} className={cx(field.fullWidth === false ? "inline-block" : "w-full")}>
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
              className="block size-5 rounded-md border border-foreground/15"
              style={{ background: val ?? "transparent" }}
            />
          }
          display={<span className="font-mono uppercase">{val}</span>}
          hasValue={!!val}
          placeholder={placeholder}
          onClear={clearable ? () => setVal(null) : undefined}
          name={name}
          formValue={val ?? undefined}
          panelLabel="Choose colour"
          panelClassName="p-3"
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
