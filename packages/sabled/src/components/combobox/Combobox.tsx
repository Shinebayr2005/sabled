import { describedBy, fieldHint } from "../../utils/describedBy";
import "../../styles/base.css";
import "../field-base/styles.css";
import "../listbox-base/styles.css";
import "./styles.css";
import React, {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { cx, merge } from "../../utils/cx";
import { FormValue } from "../../utils/FormValue";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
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
import { t, useWords } from "../../utils/locale";
import { pointedAtByForm } from "../../utils/validity";

export type { ListOption as ComboboxOption } from "../../utils/listbox";

export interface ComboboxProps
  extends
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "size" | "color" | "value" | "defaultValue" | "onChange"
    >,
    FieldBaseProps {
  options: ListOptionInput[];
  /** Selected option value (or, with `allowCustomValue`, any text). */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Text in the field. Control it to load options from a server as the person types. */
  inputValue?: string;
  onInputChange?: (text: string) => void;
  /** Keep typed text that matches no option as the value (an Autocomplete). */
  allowCustomValue?: boolean;
  /** Custom matcher, or `false` to show every option (when the server filters). */
  filter?: ((option: ListOption, query: string) => boolean) | false;
  /** Open the list when the field gets focus. Default true. */
  openOnFocus?: boolean;
  loading?: boolean;
  emptyText?: React.ReactNode;
  clearable?: boolean;
  startContent?: React.ReactNode;
  renderOption?: (
    option: ListOption,
    state: { active: boolean; selected: boolean },
  ) => React.ReactNode;
  onOpenChange?: (open: boolean) => void;
  classNames?: Partial<Record<"base" | "label" | "field" | "input" | "listbox" | "helper", string>>;
  styles?: Partial<
    Record<"base" | "label" | "field" | "input" | "listbox" | "helper", React.CSSProperties>
  >;
}

/**
 * A text field with a filtered list of options: type to narrow, arrows to
 * move, Enter to pick. Strict by default (the value is always an option);
 * `allowCustomValue` (or `Autocomplete`) keeps free text.
 */
const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      options: rawOptions,
      value,
      defaultValue = null,
      onValueChange,
      inputValue,
      onInputChange,
      allowCustomValue = false,
      filter: filterProp,
      openOnFocus = true,
      loading = false,
      emptyText,
      clearable = true,
      startContent,
      renderOption,
      onOpenChange,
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
      onFocus,
      onBlur,
      onKeyDown,
      readOnly,
      ...props
    },
    ref,
  ) => {
    useWords();
    const options = useMemo(() => rawOptions.map(toOption), [rawOptions]);
    const filter = filterProp === undefined ? defaultFilter : filterProp;
    const [val, setVal] = useControllable(value, defaultValue, onValueChange);
    const labelOf = (v: string | null) =>
      v == null ? "" : (options.find((o) => o.value === v)?.label ?? (allowCustomValue ? v : ""));
    const [text, setTextState] = useControllable(inputValue, labelOf(val), onInputChange);
    const [open, setOpenState] = useState(false);
    const [query, setQuery] = useState("");
    const [cursor, setActive] = useState(-1);
    const [focused, setFocused] = useState(false);
    // opened by focus alone: a screen reader first says the field, not an option
    const [quiet, setQuiet] = useState(false);
    const input = useRef<HTMLInputElement>(null);
    const box = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => input.current!, []);
    const auto = useId();
    const id = idProp ?? auto;
    const listId = `${id}-list`;
    const field = useFieldError(name, errorMessage, undefined, value);
    const invalid = invalidProp || !!field.error;

    // Re-sync the text when the value changes from outside while closed.
    const [seen, setSeen] = useState(val);
    if (seen !== val) {
      setSeen(val);
      if (!open && inputValue === undefined) setTextState(labelOf(val));
    }

    const shown = useMemo(
      () => (filter && query ? options.filter((o) => filter(o, query)) : options),
      [options, filter, query],
    );

    // New results (a server answer, a reorder) keep the same option highlighted,
    // so Enter picks what the user is looking at, not whatever slid into its row.
    const [prevShown, setPrevShown] = useState(shown);
    if (prevShown !== shown) {
      setPrevShown(shown);
      const was = prevShown[cursor]?.value;
      const now = was === undefined ? -1 : shown.findIndex((o) => o.value === was);
      if (now !== cursor) setActive(now);
    }

    const expanded =
      open && !disabled && !readOnly && (shown.length > 0 || loading || !allowCustomValue);
    const active = !expanded
      ? -1
      : shown[cursor] && !shown[cursor].disabled
        ? cursor
        : step(shown, -1, 1);
    useEffect(() => {
      if (open && (disabled || readOnly)) {
        setOpenState(false);
        setFocused(false);
        setQuery("");
        onOpenChange?.(false);
      }
    }, [open, disabled, readOnly, onOpenChange]);
    const setOpen = (o: boolean) => {
      if (o === open) return;
      setOpenState(o);
      onOpenChange?.(o);
      if (o) {
        const i = shown.findIndex((x) => x.value === val);
        setActive(i >= 0 ? i : step(shown, -1, 1));
      }
    };
    const pick = (o: ListOption) => {
      field.clear();
      setVal(o.value);
      setTextState(o.label);
      setQuery("");
      setOpen(false);
    };
    const settle = () => {
      // Leaving the field: free text stays (custom), otherwise snap back to the option.
      if (allowCustomValue) {
        const exact = options.find((o) => o.label.toLowerCase() === text.trim().toLowerCase());
        const next = exact?.disabled ? val : exact ? exact.value : text.trim() || null;
        if (exact?.disabled) setTextState(labelOf(val));
        if (next !== val) setVal(next);
      } else if (!text) {
        if (val !== null) setVal(null);
      } else setTextState(labelOf(val));
      setQuery("");
      setOpen(false);
    };

    const activeOption = shown[active];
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
              fieldBox({
                size,
                variant,
                color,
                radius,
                focused: focused || open,
                invalid,
                disabled,
              }),
              "gap-2",
            ),
            classNames?.field,
          )}
          style={styles?.field}
        >
          {startContent && <span className="shrink-0 text-default-500">{startContent}</span>}
          <input
            ref={input}
            id={id}
            role="combobox"
            aria-expanded={expanded}
            aria-controls={expanded ? listId : undefined}
            aria-autocomplete="list"
            aria-activedescendant={activeOption && !quiet ? optionId(listId, active) : undefined}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            autoComplete="off"
            disabled={disabled}
            readOnly={readOnly}
            placeholder={placeholder}
            value={text}
            onChange={(e) => {
              setTextState(e.target.value);
              setQuery(e.target.value);
              setActive(-1);
              setQuiet(false);
              if (!open) {
                setOpenState(true);
                onOpenChange?.(true);
              }
            }}
            onFocus={(e) => {
              onFocus?.(e);
              setFocused(true);
              if (openOnFocus && !readOnly && !pointedAtByForm()) {
                setQuiet(true);
                setOpen(true);
              }
            }}
            onBlur={(e) => {
              onBlur?.(e);
              setFocused(false);
              settle();
            }}
            onClick={() => !readOnly && setOpen(true)}
            onKeyDown={(e) => {
              onKeyDown?.(e);
              if (e.defaultPrevented || readOnly || disabled || e.nativeEvent.isComposing) return;
              if (e.key.startsWith("Arrow")) setQuiet(false);
              if (e.key === "ArrowDown") {
                e.preventDefault();
                if (!open) setOpen(true);
                else setActive(step(shown, active, 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                if (!open) setOpen(true);
                else setActive(step(shown, active, -1));
              } else if (e.key === "Enter" && open) {
                if (activeOption && !activeOption.disabled) {
                  e.preventDefault();
                  pick(activeOption);
                } else if (allowCustomValue) {
                  e.preventDefault();
                  settle();
                }
              } else if (e.key === "Escape" && open) {
                e.preventDefault();
                e.stopPropagation();
                setTextState(allowCustomValue ? text : labelOf(val));
                setQuery("");
                setOpen(false);
              }
            }}
            className={merge(
              "sb min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-default-500 disabled:cursor-not-allowed",
              classNames?.input,
            )}
            {...props}
            aria-describedby={describedBy(
              props["aria-describedby"],
              fieldHint(id, description, invalid && (field.error ?? errorMessage)),
            )}
            style={styles?.input ? { ...props.style, ...styles?.input } : props.style}
          />
          {clearable && text && !disabled && !readOnly && (
            <button
              type="button"
              tabIndex={-1}
              aria-label={t("Clear")}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setTextState("");
                setQuery("");
                setVal(null);
                input.current?.focus();
              }}
              className="sb sb-press sb-press-sm inline-flex size-6 pointer-coarse:size-8! shrink-0 items-center justify-center rounded text-default-600 hover:text-foreground"
            >
              <Icon name="close" size={14} />
            </button>
          )}
          {!allowCustomValue && (
            <button
              type="button"
              tabIndex={-1}
              aria-label={open ? t("Close options") : t("Show options")}
              disabled={disabled || readOnly}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                input.current?.focus();
                setOpen(!open);
              }}
              className="sb sb-press sb-press-sm inline-flex size-6 pointer-coarse:size-8! shrink-0 items-center justify-center rounded text-default-600 enabled:hover:text-foreground"
            >
              <Icon
                name="chevronDown"
                size={16}
                className={cx("transition-transform duration-200", open && "rotate-180")}
              />
            </button>
          )}
          <FormValue
            name={name}
            value={val}
            required={required}
            disabled={disabled}
            onReset={() => setVal(defaultValue)}
          />
        </div>
        <FloatingPanel open={expanded} anchor={box} matchWidth onDismiss={() => settle()}>
          <OptionList
            id={listId}
            options={shown}
            active={active}
            query={query}
            selected={(o) => o.value === val}
            onPick={pick}
            onHover={setActive}
            emptyText={emptyText}
            loading={loading}
            renderOption={renderOption}
            label={typeof label === "string" ? label : undefined}
            className={classNames?.listbox}
            style={styles?.listbox}
          />
        </FloatingPanel>
      </FieldFrame>
    );
  },
);
Combobox.displayName = "Combobox";

export type AutocompleteProps = Omit<ComboboxProps, "allowCustomValue">;

/** A text field that suggests options but accepts any text (search boxes, tags, cities). */
export const Autocomplete = forwardRef<HTMLInputElement, AutocompleteProps>((props, ref) => (
  <Combobox ref={ref} allowCustomValue {...props} />
));
Autocomplete.displayName = "Autocomplete";

export default Combobox;
