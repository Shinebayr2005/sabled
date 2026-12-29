import { describedBy, fieldHint } from "../../utils/describedBy";
import "../../styles/base.css";
import "../field-base/styles.css";
import "../listbox-base/styles.css";
import "./styles.css";
import React, { forwardRef, useId, useImperativeHandle, useMemo, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { useFormReset } from "../../hooks/useFormReset";
import { useFieldError } from "../form/context";
import { FieldFrame, fieldBox, type FieldBaseProps } from "../../utils/field";
import { FloatingPanel } from "../../utils/FloatingPanel";
import {
  OptionList,
  defaultFilter,
  optionId,
  step,
  toOption,
  type ListOption,
  type ListOptionInput,
} from "../../utils/listbox";

export interface MentionsProps
  extends
    Omit<
      React.TextareaHTMLAttributes<HTMLTextAreaElement>,
      "size" | "color" | "value" | "defaultValue" | "onChange"
    >,
    FieldBaseProps {
  /** People, tags or anything to insert. Per trigger with `optionsFor`. */
  options?: ListOptionInput[];
  /** Options for a given trigger, e.g. "@" → users, "#" → channels. */
  optionsFor?: (trigger: string, query: string) => ListOptionInput[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Characters that open the list. Default ["@"]. */
  triggers?: string[];
  /** Called when the person types after a trigger (load options from a server here). */
  onSearch?: (query: string, trigger: string) => void;
  /** Called after an option is inserted. */
  onInsert?: (option: ListOption, trigger: string) => void;
  loading?: boolean;
  emptyText?: React.ReactNode;
  rows?: number;
  classNames?: Partial<
    Record<"base" | "label" | "field" | "textarea" | "listbox" | "helper", string>
  >;
  styles?: Partial<
    Record<"base" | "label" | "field" | "textarea" | "listbox" | "helper", React.CSSProperties>
  >;
}

interface Match {
  trigger: string;
  start: number;
  query: string;
}

/** Find "@que|" right before the caret: a trigger at a word start, no spaces after it. */
function findMatch(text: string, caret: number, triggers: string[]): Match | null {
  for (let i = caret - 1; i >= 0; i--) {
    const ch = text[i];
    if (/\s/.test(ch)) return null;
    if (triggers.includes(ch) && (i === 0 || /\s/.test(text[i - 1])))
      return { trigger: ch, start: i, query: text.slice(i + 1, caret) };
  }
  return null;
}

/**
 * A textarea where typing @ (or another trigger) suggests people or tags;
 * Enter or Tab inserts the pick. Plain text in, plain text out.
 */
const Mentions = forwardRef<HTMLTextAreaElement, MentionsProps>(
  (
    {
      options = [],
      optionsFor,
      value,
      defaultValue = "",
      onValueChange,
      triggers = ["@"],
      onSearch,
      onInsert,
      loading = false,
      emptyText,
      rows = 3,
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
      name,
      className,
      classNames,
      styles,
      id: idProp,
      onKeyDown,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const [text, setText] = useControllable(value, defaultValue, onValueChange);
    const [match, setMatch] = useState<Match | null>(null);
    const [active, setActive] = useState(0);
    const [focused, setFocused] = useState(false);
    const area = useRef<HTMLTextAreaElement>(null);
    useFormReset(area, () => setText(defaultValue));
    const box = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => area.current!, []);
    const auto = useId();
    const id = idProp ?? auto;
    const listId = `${id}-list`;
    const field = useFieldError(name, errorMessage, undefined, value);
    const invalid = invalidProp || !!field.error;

    const shown = useMemo(() => {
      if (!match) return [];
      const src = (optionsFor ? optionsFor(match.trigger, match.query) : options).map(toOption);
      return onSearch || !match.query ? src : src.filter((o) => defaultFilter(o, match.query));
    }, [match, options, optionsFor, onSearch]);
    const open = !!match && (shown.length > 0 || loading);

    const update = (t: string, caret: number) => {
      const m = findMatch(t, caret, triggers);
      setMatch(m);
      setActive(0);
      if (m) onSearch?.(m.query, m.trigger);
    };
    const insert = (o: ListOption) => {
      if (!match) return;
      const before = text.slice(0, match.start);
      const after = text.slice(match.start + 1 + match.query.length);
      const piece = `${match.trigger}${o.value} `;
      const next = before + piece + after.replace(/^ /, "");
      setText(next);
      field.clear();
      onInsert?.(o, match.trigger);
      setMatch(null);
      const caret = before.length + piece.length;
      requestAnimationFrame(() => area.current?.setSelectionRange(caret, caret));
    };

    return (
      <FieldFrame
        label={label}
        description={description}
        errorMessage={field.error ?? errorMessage}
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
        <div
          ref={box}
          className={merge(
            cx(
              fieldBox({ size, variant, color, radius, focused, invalid, disabled }),
              "h-auto py-2",
            ),
            classNames?.field,
          )}
          style={styles?.field}
        >
          <textarea
            ref={area}
            id={id}
            name={name}
            rows={rows}
            value={text}
            disabled={disabled}
            required={required}
            aria-controls={open ? listId : undefined}
            aria-autocomplete="list"
            aria-activedescendant={open && shown[active] ? optionId(listId, active) : undefined}
            aria-invalid={invalid || undefined}
            onChange={(e) => {
              setText(e.target.value);
              update(e.target.value, e.target.selectionStart);
            }}
            onSelect={(e) => {
              const t = e.currentTarget;
              if (t.selectionStart === t.selectionEnd) {
                const m = findMatch(t.value, t.selectionStart, triggers);
                if (!m) setMatch(null);
              }
            }}
            onFocus={() => setFocused(true)}
            onBlur={(e) => {
              onBlur?.(e);
              setFocused(false);
              setMatch(null);
            }}
            onKeyDown={(e) => {
              onKeyDown?.(e);
              if (!open || e.defaultPrevented) return;
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive(step(shown, active, 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive(step(shown, active, -1));
              } else if ((e.key === "Enter" || e.key === "Tab") && !e.nativeEvent.isComposing) {
                const o = shown[active];
                if (o && !o.disabled) {
                  e.preventDefault();
                  insert(o);
                }
              } else if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                setMatch(null);
              }
            }}
            className={merge(
              "sb min-w-0 flex-1 resize-y bg-transparent text-foreground outline-none placeholder:text-default-500 disabled:cursor-not-allowed",
              classNames?.textarea,
            )}
            {...props}
            aria-describedby={describedBy(
              props["aria-describedby"],
              fieldHint(id, description, invalid && (field.error ?? errorMessage)),
            )}
            style={styles?.textarea ? { ...props.style, ...styles?.textarea } : props.style}
          />
        </div>
        <FloatingPanel open={open} anchor={box} onDismiss={() => setMatch(null)} className="w-64">
          <OptionList
            id={listId}
            options={shown}
            active={active}
            query={match?.query}
            onPick={insert}
            onHover={setActive}
            emptyText={emptyText}
            loading={loading}
            className={classNames?.listbox}
            style={styles?.listbox}
          />
        </FloatingPanel>
      </FieldFrame>
    );
  },
);
Mentions.displayName = "Mentions";
export default Mentions;
