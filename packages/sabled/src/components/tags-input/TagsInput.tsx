import { describedBy, fieldHint } from "../../utils/describedBy";
import "../../styles/base.css";
import "../field-base/styles.css";
import "./styles.css";
import React, { forwardRef, useId, useImperativeHandle, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { FormValue } from "../../utils/FormValue";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import { useFieldError } from "../form/context";
import { FieldFrame, fieldBox, type FieldBaseProps } from "../../utils/field";
import { announce } from "../../utils/announce";
import { t as word, useWords } from "../../utils/locale";

export interface TagsInputProps
  extends
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "color" | "value" | "defaultValue">,
    FieldBaseProps {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Most tags allowed. */
  max?: number;
  /** Keys (besides Enter) that turn the typed text into a tag. Default [","]. */
  separators?: string[];
  /** Allow the same tag twice. */
  allowDuplicates?: boolean;
  /** Return false (or a reason string) to refuse a tag. */
  validate?: (tag: string, tags: string[]) => boolean | string;
  /** Add the typed text when the field loses focus. Default true. */
  addOnBlur?: boolean;
  /** Show a button that removes every tag. */
  clearable?: boolean;
  classNames?: Partial<Record<"base" | "label" | "field" | "tag" | "input" | "helper", string>>;
  styles?: Partial<
    Record<"base" | "label" | "field" | "tag" | "input" | "helper", React.CSSProperties>
  >;
}

/**
 * Type and press Enter (or comma) to add tags; Backspace in an empty
 * field removes the last one. Pasting "a, b, c" adds three.
 */
const TagsInput = forwardRef<HTMLInputElement, TagsInputProps>(
  (
    {
      value,
      defaultValue = [],
      onValueChange,
      max,
      separators = [","],
      allowDuplicates = false,
      validate,
      addOnBlur = true,
      clearable = false,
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
      placeholder,
      name,
      className,
      classNames,
      styles,
      id: idProp,
      onKeyDown,
      onBlur,
      onPaste,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [tags, setTags] = useControllable(value, defaultValue, onValueChange);
    const [text, setText] = useState("");
    const [reason, setReason] = useState<string | null>(null);
    const [focused, setFocused] = useState(false);
    const input = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => input.current!, []);
    const auto = useId();
    const id = idProp ?? auto;
    const field = useFieldError(name, errorMessage, undefined, value);
    const invalid = invalidProp || !!field.error || !!reason;
    const tagAction =
      "sb sb-press sb-press-sm inline-flex shrink-0 size-6 pointer-coarse:size-8! items-center justify-center rounded text-default-600 hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus";
    const full = max !== undefined && tags.length >= max;

    const add = (raw: string[]) => {
      const next = [...tags];
      let why: string | null = null;
      for (const r of raw) {
        const tag = r.trim();
        if (!tag) continue;
        if (max !== undefined && next.length >= max) {
          why = word("At most {1}", max);
          break;
        }
        if (!allowDuplicates && next.includes(tag)) {
          why = word('"{1}" is already added', tag);
          continue;
        }
        const ok = validate?.(tag, next) ?? true;
        if (ok !== true) {
          why = typeof ok === "string" ? ok : word('"{1}" is not allowed', tag);
          continue;
        }
        next.push(tag);
      }
      setReason(why);
      if (next.length !== tags.length) {
        field.clear();
        setTags(next);
        announce(word("{1} added", next.slice(tags.length).join(", ")));
      }
    };
    const remove = (i: number) => {
      setTags(tags.filter((_, k) => k !== i));
      announce(word("{1} removed", tags[i]));
      setReason(null);
      input.current?.focus();
    };
    const split = (s: string) => {
      let parts = [s];
      for (const sep of separators) parts = parts.flatMap((p) => p.split(sep));
      return parts;
    };

    return (
      <FieldFrame
        label={label}
        description={description}
        errorMessage={reason ?? field.error ?? errorMessage}
        invalid={invalid}
        required={required}
        size={size}
        htmlFor={id}
        helperId={`${id}-h`}
        fullWidth={fullWidth}
        className={className}
        classNames={classNames}
        styles={styles}
      >
        {/* Clicking the box focuses the text field inside it. */}
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <div
          onClick={() => input.current?.focus()}
          className={merge(
            cx(
              fieldBox({ size, variant, color, radius, focused, invalid, disabled }),
              "h-auto cursor-text flex-wrap gap-1.5 py-1.5",
            ),
            classNames?.field,
          )}
          style={styles?.field}
        >
          {tags.map((t, i) => (
            <span
              key={allowDuplicates ? `${t}-${i}` : t}
              className={merge(
                "sb-pop-in inline-flex h-6 pointer-coarse:h-8! max-w-full items-center gap-1 rounded-md border border-default-200 bg-content1 ps-2 pe-0.5 text-xs font-medium text-default-800 shadow-xs",
                classNames?.tag,
              )}
              style={styles?.tag}
            >
              <span className="truncate">{t}</span>
              {!disabled && (
                <button
                  type="button"
                  aria-label={word("Remove {1}", t)}
                  onClick={(e) => {
                    e.stopPropagation();
                    remove(i);
                  }}
                  className={tagAction}
                >
                  <Icon name="close" size={12} />
                </button>
              )}
            </span>
          ))}
          <input
            ref={input}
            id={id}
            value={text}
            disabled={disabled}
            placeholder={tags.length ? undefined : placeholder}
            readOnly={full}
            aria-invalid={invalid || undefined}
            onChange={(e) => {
              const v = e.target.value;
              const hit = separators.find((s) => v.includes(s));
              if (hit) {
                const parts = split(v);
                setText(parts.pop() ?? "");
                add(parts);
              } else setText(v);
            }}
            onPaste={(e) => {
              onPaste?.(e);
              const t = e.clipboardData.getData("text");
              if (separators.some((s) => t.includes(s)) || t.includes("\n")) {
                e.preventDefault();
                add(split(t.replace(/\n/g, separators[0] ?? ",")));
              }
            }}
            onKeyDown={(e) => {
              onKeyDown?.(e);
              if (e.defaultPrevented || e.nativeEvent.isComposing) return;
              if (e.key === "Enter") {
                if (text.trim()) {
                  e.preventDefault();
                  add([text]);
                  setText("");
                }
              } else if (e.key === "Backspace" && !text && tags.length) {
                remove(tags.length - 1);
              }
            }}
            onFocus={() => setFocused(true)}
            onBlur={(e) => {
              onBlur?.(e);
              setFocused(false);
              if (addOnBlur && text.trim()) {
                add([text]);
                setText("");
              }
            }}
            className={merge(
              "sb min-w-[6ch] flex-1 bg-transparent text-foreground outline-none placeholder:text-default-500",
              classNames?.input,
            )}
            {...props}
            aria-describedby={describedBy(
              props["aria-describedby"],
              fieldHint(id, description, invalid && (reason ?? field.error ?? errorMessage)),
            )}
            style={styles?.input ? { ...props.style, ...styles?.input } : props.style}
          />
          {clearable && tags.length > 0 && !disabled && (
            <button
              type="button"
              aria-label={word("Remove all")}
              onClick={(e) => {
                e.stopPropagation();
                setTags([]);
                input.current?.focus();
              }}
              className={cx(tagAction, "ms-auto")}
            >
              <Icon name="close" size={14} />
            </button>
          )}
          <FormValue
            name={name}
            value={tags}
            required={required}
            disabled={disabled}
            onReset={() => setTags(defaultValue)}
          />
        </div>
      </FieldFrame>
    );
  },
);
TagsInput.displayName = "TagsInput";
export default TagsInput;
