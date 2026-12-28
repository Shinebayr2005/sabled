import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import type { SbSize } from "../../utils/props";
import { t, useWords } from "../../utils/locale";

export interface EditableProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue" | "onSubmit"
> {
  classNames?: Partial<
    Record<"base" | "input" | "message" | "actions" | "save" | "cancel" | "preview", string>
  >;
  styles?: Partial<
    Record<
      "base" | "input" | "message" | "actions" | "save" | "cancel" | "preview",
      React.CSSProperties
    >
  >;

  value?: string;
  defaultValue?: string;
  /** Called with the saved text (Enter, blur or the check button). */
  onSave?: (value: string) => Promise<void>;
  saveErrorLabel?: string;
  onValueChange?: (value: string) => void;
  /** Called when editing is cancelled (Escape). */
  onCancel?: (previous: string) => void;
  onEditingChange?: (editing: boolean) => void;
  placeholder?: string;
  /** Multi-line: a textarea; Enter adds a line, Ctrl/⌘+Enter saves. */
  multiline?: boolean;
  /** Save when the field loses focus. Default true. */
  submitOnBlur?: boolean;
  /** Show check / cross buttons while editing. */
  controls?: boolean;
  /** Start in edit mode. */
  defaultEditing?: boolean;
  disabled?: boolean;
  size?: SbSize;
  /** Accessible name of the field (and of the edit button). */
  "aria-label"?: string;
}

const text: Record<SbSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-xl font-semibold",
};

/**
 * Text you can click to edit in place, such as a document title. Enter
 * saves, Escape restores the old text.
 */
const Editable = forwardRef<HTMLDivElement, EditableProps>(
  (
    {
      classNames,
      styles,
      value,
      defaultValue = "",
      onValueChange,
      onSave,
      saveErrorLabel = t("Could not save. Try again."),
      onCancel,
      onEditingChange,
      placeholder = t("Click to edit"),
      multiline = false,
      submitOnBlur = true,
      controls = false,
      defaultEditing = false,
      disabled = false,
      size = "md",
      "aria-label": ariaLabel = t("Edit text"),
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [saved, setSaved] = useControllable(value, defaultValue, onValueChange);
    const [editing, setEditingState] = useState(defaultEditing);
    const [draft, setDraft] = useState(saved);
    const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
    const preview = useRef<HTMLButtonElement>(null);
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);

    const setEditing = (on: boolean) => {
      setEditingState(on);
      onEditingChange?.(on);
    };
    const start = () => {
      if (disabled) return;
      setDraft(saved);
      setEditing(true);
      requestAnimationFrame(() => {
        field.current?.focus();
        field.current?.select();
      });
    };
    const [pending, setPending] = useState(false);
    const [failed, setFailed] = useState(false);
    const saving = useRef(false);
    const finish = async (save: boolean) => {
      if (saving.current) return;
      setFailed(false);
      if (save && onSave && saved !== draft) {
        saving.current = true;
        setPending(true);
        try {
          await onSave(draft);
        } catch {
          setFailed(true);
          requestAnimationFrame(() => field.current?.focus());
          return;
        } finally {
          saving.current = false;
          setPending(false);
        }
      }
      if (save) {
        if (draft !== saved) setSaved(draft);
      } else onCancel?.(saved);
      setEditing(false);
      requestAnimationFrame(() => preview.current?.focus());
    };

    const Field = multiline ? "textarea" : "input";
    return (
      <div
        ref={root}
        className={merge(
          cx("sb group inline-flex max-w-full items-start gap-1", text[size]),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {editing ? (
          <>
            <Field
              ref={field}
              readOnly={pending}
              aria-busy={pending || undefined}
              aria-invalid={failed || undefined}
              value={draft}
              aria-label={ariaLabel}
              placeholder={placeholder}
              rows={multiline ? 3 : undefined}
              onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                setFailed(false);
                setDraft(e.target.value);
              }}
              onBlur={(e: React.FocusEvent) => {
                if (root.current?.contains(e.relatedTarget as Node)) return;
                finish(submitOnBlur);
              }}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  finish(false);
                } else if (
                  e.key === "Enter" &&
                  !(e.nativeEvent as KeyboardEvent).isComposing &&
                  (!multiline || e.metaKey || e.ctrlKey)
                ) {
                  e.preventDefault();
                  finish(true);
                }
              }}
              className={merge(
                cx(
                  "sb min-w-[8ch] flex-1 rounded-md bg-content1 px-1.5 py-0.5 text-inherit outline-2 outline-primary [font:inherit] [field-sizing:content]",
                  multiline && "resize-y",
                ),
                classNames?.input,
              )}
              style={styles?.input}
            />
            {failed && (
              <span
                role="alert"
                className={merge("text-xs text-danger-700", classNames?.message)}
                style={styles?.message}
              >
                {saveErrorLabel}
              </span>
            )}
            {controls && (
              <span
                className={merge("flex shrink-0 gap-1 self-center", classNames?.actions)}
                style={styles?.actions}
              >
                <button
                  type="button"
                  disabled={pending}
                  aria-label={t("Save")}
                  onClick={() => finish(true)}
                  className={merge(
                    "sb inline-flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground hover:opacity-90",
                    classNames?.save,
                  )}
                  style={styles?.save}
                >
                  <Icon name="check" size={14} strokeWidth={2.5} />
                </button>
                <button
                  type="button"
                  disabled={pending}
                  aria-label={t("Cancel")}
                  onClick={() => finish(false)}
                  className={merge(
                    "sb inline-flex size-7 items-center justify-center rounded-md bg-default-100 text-default-700 hover:bg-default-200",
                    classNames?.cancel,
                  )}
                  style={styles?.cancel}
                >
                  <Icon name="close" size={14} />
                </button>
              </span>
            )}
          </>
        ) : (
          <button
            ref={preview}
            type="button"
            disabled={disabled}
            onClick={start}
            aria-label={`${ariaLabel}: ${saved || placeholder}`}
            className={merge(
              cx(
                "sb sb-press -mx-1.5 max-w-[calc(100%+0.75rem)] [--sb-press:0.99] rounded-md px-1.5 py-0.5 text-start break-words whitespace-pre-wrap transition-colors hover:bg-default-100 focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:hover:bg-transparent",
                !saved && "text-default-400",
              ),
              classNames?.preview,
            )}
            style={styles?.preview}
          >
            {saved || placeholder}
          </button>
        )}
      </div>
    );
  },
);
Editable.displayName = "Editable";
export default Editable;
