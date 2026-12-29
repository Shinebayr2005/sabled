import { describedBy, fieldHint } from "../../utils/describedBy";
import "../../styles/base.css";
import "../field-base/styles.css";
import "./styles.css";
import React, { forwardRef, useId, useImperativeHandle, useRef } from "react";
import { cx, merge } from "../../utils/cx";
import { FormValue } from "../../utils/FormValue";
import { useFieldError } from "../form/context";
import { useControllable } from "../../hooks/useControllable";
import { FieldFrame, fieldRadius, type FieldRadius } from "../../utils/field";
import { fieldClasses, type FieldColor, type FieldVariant } from "../../utils/fieldStyles";
import type { SbSize } from "../../utils/props";
import { t, useWords } from "../../utils/locale";

export interface PinInputProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue" | "color"
> {
  classNames?: Partial<
    Record<"base" | "group" | "separator" | "input" | "label" | "helper", string>
  >;
  styles?: Partial<
    Record<"base" | "group" | "separator" | "input" | "label" | "helper", React.CSSProperties>
  >;

  /** Number of boxes. Default 6. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called once every box is filled. */
  onComplete?: (value: string) => void;
  /** `numeric` (default) accepts digits; `alphanumeric` letters too. */
  type?: "numeric" | "alphanumeric";
  /** Show dots instead of the characters. */
  mask?: boolean;
  /** Put a gap after this many boxes, e.g. 3 for "123 456". */
  groupSize?: number;
  label?: React.ReactNode;
  description?: React.ReactNode;
  errorMessage?: React.ReactNode;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  size?: SbSize;
  variant?: FieldVariant;
  color?: FieldColor;
  radius?: FieldRadius;
  /** Form field name: a hidden input carries the joined value. */
  name?: string;
  placeholder?: string;
}

const box: Record<SbSize, string> = {
  sm: "size-8 text-sm",
  md: "size-10 text-base",
  lg: "size-12 text-lg",
};

/**
 * One-time code entry: one box per character. Typing moves on, Backspace
 * moves back, pasting a code fills every box, and the phone suggests codes
 * from SMS (`autocomplete="one-time-code"`).
 */
const PinInput = forwardRef<HTMLDivElement, PinInputProps>(
  (
    {
      classNames,
      styles,
      length = 6,
      value,
      defaultValue = "",
      onValueChange,
      onComplete,
      type = "numeric",
      mask = false,
      groupSize,
      label,
      description,
      errorMessage,
      invalid: invalidProp = false,
      disabled = false,
      required = false,
      autoFocus = false,
      size = "md",
      variant = "outlined",
      color = "default",
      radius = "md",
      name,
      placeholder = "○",
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [val, setVal] = useControllable(value, defaultValue, onValueChange);
    const field = useFieldError(name, errorMessage, undefined, value);
    const invalid = invalidProp || !!field.error;
    const inputs = useRef<(HTMLInputElement | null)[]>([]);
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);
    const id = useId();
    const allowed = type === "numeric" ? /^[0-9]$/ : /^[a-zA-Z0-9]$/;
    const chars = Array.from({ length }, (_, i) => val[i] ?? "");
    const tone = invalid ? "danger" : color;

    const commit = (next: string[]) => {
      const joined = next.join("").slice(0, length);
      setVal(joined);
      field.clear();
      if (joined.length === length && next.every(Boolean)) onComplete?.(joined);
    };
    const focus = (i: number) => {
      const el = inputs.current[Math.max(0, Math.min(length - 1, i))];
      el?.focus();
      el?.select();
    };
    const fill = (start: number, text: string) => {
      const clean = [...text].filter((c) => allowed.test(c));
      if (!clean.length) return;
      const next = [...chars];
      clean.forEach((c, k) => {
        if (start + k < length) next[start + k] = type === "alphanumeric" ? c.toUpperCase() : c;
      });
      commit(next);
      focus(Math.min(start + clean.length, length - 1));
    };

    return (
      <FieldFrame
        label={label}
        description={description}
        errorMessage={field.error ?? errorMessage}
        invalid={invalid}
        required={required}
        size={size}
        labelId={`${id}-l`}
        helperId={`${id}-h`}
        fullWidth={false}
        className={merge("min-w-0 max-w-full", className)}
        classNames={classNames}
        styles={styles}
      >
        <div
          ref={root}
          role="group"
          aria-labelledby={label ? `${id}-l` : undefined}
          className={merge("flex items-center gap-2", classNames?.group)}
          {...props}
          aria-describedby={describedBy(
            props["aria-describedby"],
            fieldHint(id, description, invalid && (field.error ?? errorMessage)),
          )}
          style={styles?.group ? { ...props.style, ...styles?.group } : props.style}
        >
          {chars.map((c, i) => (
            <React.Fragment key={i}>
              {groupSize && i > 0 && i % groupSize === 0 && (
                <span
                  aria-hidden
                  className={merge("text-default-400", classNames?.separator)}
                  style={styles?.separator}
                >
                  –
                </span>
              )}
              <input
                ref={(el) => {
                  inputs.current[i] = el;
                }}
                value={c}
                type={mask ? "password" : "text"}
                inputMode={type === "numeric" ? "numeric" : "text"}
                autoComplete={i === 0 ? "one-time-code" : "off"}
                // eslint-disable-next-line jsx-a11y/no-autofocus
                autoFocus={autoFocus && i === 0}
                disabled={disabled}
                aria-label={t("Character {1} of {2}", i + 1, length)}
                aria-invalid={invalid || undefined}
                placeholder={placeholder}
                maxLength={length}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  const t = e.target.value;
                  if (t.length > 1) fill(i, t.length > length ? t : t.replace(c, ""));
                  else if (t === "") {
                    const next = [...chars];
                    next[i] = "";
                    commit(next);
                  } else fill(i, t);
                }}
                onPaste={(e) => {
                  e.preventDefault();
                  fill(i, e.clipboardData.getData("text"));
                }}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !c) {
                    e.preventDefault();
                    const next = [...chars];
                    next[i - 1] = "";
                    if (i > 0) commit(next);
                    focus(i - 1);
                  } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                    // the boxes run leftward in right-to-left
                    e.preventDefault();
                    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
                    focus(i + ((e.key === "ArrowRight") !== rtl ? 1 : -1));
                  } else if (e.key === "Home") {
                    e.preventDefault();
                    focus(0);
                  } else if (e.key === "End") {
                    e.preventDefault();
                    focus(length - 1);
                  }
                }}
                className={merge(
                  cx(
                    "sb min-w-0 text-center font-semibold tabular-nums transition-[background-color,border-color,box-shadow,scale] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] outline-none focus:scale-[1.06] motion-reduce:focus:scale-100 placeholder:text-default-300 disabled:cursor-not-allowed disabled:opacity-50",
                    box[size],
                    fieldClasses(tone, variant, !!c),
                    variant !== "underlined" && fieldRadius[radius],
                    "sb-field-focus",
                  ),
                  classNames?.input,
                )}
                style={styles?.input}
              />
            </React.Fragment>
          ))}
          <FormValue
            name={name}
            value={val}
            required={required}
            disabled={disabled}
            onReset={() => setVal(defaultValue)}
          />
        </div>
      </FieldFrame>
    );
  },
);
PinInput.displayName = "PinInput";
export default PinInput;
