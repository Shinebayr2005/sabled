import { merge } from "../../utils/cx";
import { describedBy } from "../../utils/describedBy";
import "../../styles/base.css";
import "../field-base/styles.css";
import "../../styles/float.css";
import "./styles.css";
import React, {
  forwardRef,
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
  useId,
  useImperativeHandle,
} from "react";
import { useFieldError } from "../form/context";
import { FormValue } from "../../utils/FormValue";
import { useLatest } from "../../hooks/useLatest";
import { showRow, useRows } from "../../utils/useRows";
import { toLegacySize, type SbLegacySize, type SbSize } from "../../utils/props";
import { nextEnabled } from "../../utils/nextEnabled";
import Portal from "../../utils/Portal";
import { useFloating, useIsomorphicLayoutEffect } from "../../hooks/useFloating";
import { usePresence } from "../../hooks/usePresence";
import { fieldClasses } from "../../utils/fieldStyles";
import NativeSelect, { type NativeSelectProps } from "../native-select/NativeSelect";
import { inert } from "../../utils/inert";
import { t, useWords } from "../../utils/locale";

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  group?: string;
  description?: string;
  icon?: React.ReactNode;
}

/** Inner parts of Select that `classNames` can style. */
export type SelectSlot = "base" | "label" | "trigger" | "value" | "listbox" | "option" | "helper";

export type SelectVariant = "filled" | "faded" | "outlined" | "underlined" | "borderless";

export interface SelectProps {
  /** Extra classes for inner parts (`className` styles the trigger). */
  classNames?: Partial<Record<SelectSlot, string>>;
  styles?: Partial<Record<SelectSlot, React.CSSProperties>>;
  options: SelectOption[];
  value?: string | number | (string | number)[];
  defaultValue?: string | number | (string | number)[];
  onChange?: (value: string | number | (string | number)[]) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Marks the field as invalid: red styling and `aria-invalid`. */
  invalid?: boolean;
  size?: SbSize;
  /** Same looks as Input: tinted (default), bordered, underline only, or no border. */
  variant?: SelectVariant;
  color?: "default" | "primary" | "secondary" | "success" | "warning" | "danger";
  label?: string;
  /** Help text under the field. */
  description?: string;
  /** Shown under the field when `invalid`. */
  errorMessage?: string;
  /** Form name; the selected value(s) are submitted under it. */
  name?: string;
  /** Must have a value before a `<Form>` submits. */
  required?: boolean;
  fullWidth?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  multiple?: boolean;
  loading?: boolean;
  maxHeight?: number;
  dropdownWidth?: "auto" | "full" | number | string;
  placement?: "bottom" | "top" | "auto";
  renderOption?: (option: SelectOption, isSelected: boolean) => React.ReactNode;
  noOptionsText?: string;
  className?: string;
  dropdownClassName?: string;
  minWidth?: number | string;
  maxWidth?: number | string;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  /** Same as `onChange`; matches the other form components. */
  onValueChange?: (value: string | number | (string | number)[]) => void;
  /** Called when the list opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Whether the list is open. Leave it out to let Select open and close itself. */
  open?: boolean;
  /** Start with the list open. */
  defaultOpen?: boolean;
  /**
   * Draw the chosen options your own way, such as chips. `remove` takes one out
   * of the value.
   */
  renderValue?: (
    selected: SelectOption[],
    remove: (value: string | number) => void,
  ) => React.ReactNode;
  /** Content above the options, inside the popup. */
  dropdownHeader?: React.ReactNode;
  /** Content below the options, inside the popup, such as an "Add new" button. */
  dropdownFooter?: React.ReactNode;
  /**
   * Called when the end of the list comes into view, to append more `options`.
   * Return a promise to show a loading row until it settles. Leave it out once
   * there is nothing more to load.
   */
  onLoadMore?: () => unknown;
  /** With `multiple`: how many selected labels to show before "+N". */
  maxTagCount?: number;
  /**
   * Use the browser's own select: the system picker on phones, no popup
   * script, best for long simple lists. Styled like the other fields. Not
   * with `multiple`, `searchable`, `open` or the custom parts of the popup and
   * value. The ref is then the `<select>`.
   */
  native?: boolean;
}

const CONTROLS = "button, a[href], input, select, textarea, [tabindex]";

/** A control inside the trigger that the event started on, such as a chip's remove button. */
const innerControl = (e: React.SyntheticEvent) => {
  const control = (e.target as Element).closest(CONTROLS);
  return (
    !!control &&
    control !== e.currentTarget &&
    control.tagName !== "INPUT" &&
    e.currentTarget.contains(control)
  );
};

const tabStops = (root: HTMLElement | null) =>
  [...(root?.querySelectorAll<HTMLElement>(CONTROLS) ?? [])].filter(
    (el) => el.tabIndex >= 0 && !el.matches(":disabled"),
  );

/** Pressing plain text in the popup leaves the focus in the field. */
const keepFocus = (e: React.MouseEvent) => {
  if (!(e.target as Element).closest(CONTROLS)) e.preventDefault();
};

const PopupPart = ({ footer, children }: { footer?: boolean; children: React.ReactNode }) => (
  // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- only keeps the focus where it is
  <div
    className={`shrink-0 border-default-200 p-2 text-sm ${footer ? "border-t" : "border-b"}`}
    onMouseDown={keepFocus}
  >
    {children}
  </div>
);

const Spin = () => (
  <svg className="w-4 h-4 animate-spin text-default-400" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

const CustomSelect = forwardRef<HTMLDivElement, SelectProps>(function CustomSelect(
  {
    options,
    value,
    defaultValue,
    onChange,
    placeholder = t("Select an option..."),
    disabled: disabledProp = false,
    invalid: isInvalidProp = false,
    size: sizeProp = "md",
    variant = "filled",
    color = "default",
    label,
    description,
    errorMessage,
    name,
    required: isRequired = false,
    fullWidth = false,
    searchable = false,
    clearable = false,
    multiple = false,
    loading = false,
    maxHeight = 240,
    dropdownWidth = "auto",
    placement = "auto",
    renderOption,
    noOptionsText = t("No options found"),
    className = "",
    dropdownClassName = "",
    classNames,
    styles,
    minWidth = 100,
    maxWidth = "100%",
    id,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    onValueChange,
    onOpenChange,
    maxTagCount,
    open,
    defaultOpen = false,
    renderValue,
    dropdownHeader,
    dropdownFooter,
    onLoadMore,
  },
  ref,
) {
  useWords();
  const helperText = description;
  const size = toLegacySize<SbLegacySize>(sizeProp);
  const disabled = disabledProp;
  const field = useFieldError(name, errorMessage, undefined, value);
  const clearField = useLatest(field.clear);
  const isInvalid = isInvalidProp || !!field.error;
  const errorText = field.error ?? errorMessage;
  const error = isInvalid;
  const helper = error && errorText ? errorText : helperText;
  // Determine if component is controlled
  const isControlled = value !== undefined;

  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  // Busy: nothing can be picked until the options have arrived.
  const isOpen = (open ?? innerOpen) && !loading && !disabled;
  if (innerOpen && !isOpen) setInnerOpen(false);
  const onOpenChangeRef = useLatest(onOpenChange);
  // Controlled: ask the parent. Otherwise report what happened.
  const setIsOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setInnerOpen(next);
      else if (next !== open) onOpenChangeRef.current?.(next);
    },
    [open, onOpenChangeRef],
  );
  const wasOpen = useRef(innerOpen);
  useEffect(() => {
    if (wasOpen.current === innerOpen) return;
    wasOpen.current = innerOpen;
    onOpenChangeRef.current?.(innerOpen);
  }, [innerOpen, onOpenChangeRef]);
  const [internalValue, setInternalValue] = useState(() => {
    if (multiple) {
      return (defaultValue as (string | number)[]) || [];
    }
    return defaultValue ?? "";
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [focused, setFocused] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const selectRef = useRef<HTMLDivElement>(null);
  const comboboxRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => comboboxRef.current as HTMLDivElement);

  const generatedId = useId();
  const baseId = id ?? generatedId;
  const labelId = `${baseId}-label`;
  const listboxId = `${baseId}-listbox`;
  const helperId = `${baseId}-helper`;
  const valueId = `${baseId}-value`;
  const optionId = (index: number) => `${baseId}-option-${index}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  if (!isOpen && highlightedIndex !== -1) setHighlightedIndex(-1);
  // A search only lasts while the list is open.
  if (!isOpen && searchTerm) setSearchTerm("");
  // Stays mounted while the leave animation plays. Positioned under the
  // trigger (flipped above when there's no room) from the scroll listener.
  const presence = usePresence(isOpen);
  // The list is as wide as the field, also when it starts open.
  const [fieldWidth, setFieldWidth] = useState(0);
  useIsomorphicLayoutEffect(() => {
    if (presence.mounted) setFieldWidth(comboboxRef.current?.offsetWidth ?? 0);
  });
  const { style: floatStyle, side } = useFloating(
    comboboxRef,
    dropdownRef,
    presence.mounted,
    placement === "top" ? "top-start" : "bottom-start",
    4,
  );

  // Get current value (controlled or uncontrolled)
  const currentValue = isControlled ? value : internalValue;

  // Memoized filtered options
  const filteredOptions = useMemo(() => {
    if (!searchable || !searchTerm) return options;
    const term = searchTerm.toLowerCase();
    return options.filter((option) => option.label.toLowerCase().includes(term));
  }, [options, searchable, searchTerm]);

  // One lookup per row, while labels keep the order of the options.
  const selectedValues = useMemo(
    () => (multiple ? new Set(Array.isArray(currentValue) ? currentValue : []) : null),
    [currentValue, multiple],
  );
  const selectedOption = useMemo(
    () =>
      selectedValues
        ? options.filter((option) => selectedValues.has(option.value))
        : options.find((option) => option.value === currentValue),
    [options, currentValue, selectedValues],
  );

  // Display value for the select with better truncation
  const displayValue = useMemo(() => {
    if (multiple && Array.isArray(selectedOption)) {
      if (selectedOption.length === 0) return "";
      if (maxTagCount !== undefined && selectedOption.length > maxTagCount) {
        const shown = selectedOption.slice(0, Math.max(0, maxTagCount)).map((o) => o.label);
        return [...shown, `+${selectedOption.length - shown.length}`].join(", ");
      }
      if (selectedOption.length === 1) return selectedOption[0].label;
      if (selectedOption.length === 2)
        return `${selectedOption[0].label}, ${selectedOption[1].label}`;
      return t("{1} and {2} others", selectedOption[0].label, selectedOption.length - 1);
    }
    return selectedOption ? (selectedOption as SelectOption).label : "";
  }, [selectedOption, multiple, maxTagCount]);

  const sizeClasses = {
    // same heights and text as Input, so a Select lines up with the fields next to it
    small: "px-3 py-1.5 text-sm min-h-8",
    medium: "px-3 py-2 text-sm min-h-10",
    large: "px-4 py-2.5 text-base min-h-12",
  };
  const labelSize = { small: "text-xs", medium: "text-sm", large: "text-base" };

  const commit = useCallback(
    (newValue: string | number | (string | number)[]) => {
      if (!isControlled) setInternalValue(newValue);
      clearField.current();
      onChange?.(newValue);
      if (onChange !== onValueChange) onValueChange?.(newValue);
    },
    [isControlled, onChange, onValueChange, clearField],
  );

  const handleSelect = useCallback(
    (optionValue: string | number) => {
      let newValue: string | number | (string | number)[];

      if (loading) return;
      if (multiple) {
        const currentArray = Array.isArray(currentValue) ? currentValue : [];
        const index = currentArray.indexOf(optionValue);

        if (index >= 0) {
          // Remove if already selected
          newValue = currentArray.filter((_, i) => i !== index);
        } else {
          // Add if not selected
          newValue = [...currentArray, optionValue];
        }
      } else {
        newValue = optionValue;
        setIsOpen(false);
      }

      setSearchTerm("");
      commit(newValue);
    },
    [currentValue, multiple, commit, loading, setIsOpen],
  );

  const hasValue = multiple
    ? Array.isArray(currentValue) && currentValue.length > 0
    : currentValue != null && currentValue !== "";
  const canClear = clearable && hasValue && !disabled && !loading;

  const handleClear = useCallback(
    (e: React.SyntheticEvent) => {
      e.stopPropagation();
      (searchable ? inputRef : comboboxRef).current?.focus();
      commit(multiple ? [] : "");
    },
    [searchable, multiple, commit],
  );

  const remove = useCallback(
    (optionValue: string | number) => {
      if (disabled || loading) return;
      // the pressed button goes away with its option: keep the focus in the field
      if (comboboxRef.current?.contains(document.activeElement))
        (searchable ? inputRef : comboboxRef).current?.focus();
      if (Array.isArray(currentValue)) commit(currentValue.filter((v) => v !== optionValue));
      else if (currentValue === optionValue) commit("");
    },
    [currentValue, commit, disabled, loading, searchable],
  );
  const chosen = Array.isArray(selectedOption)
    ? selectedOption
    : selectedOption
      ? [selectedOption]
      : [];
  // A single choice makes room for what is typed.
  const customValue =
    !loading && renderValue && chosen.length > 0 && (multiple || !searchTerm)
      ? // eslint-disable-next-line react-hooks/refs -- `remove` runs on a press, not while drawing
        renderValue(chosen, remove)
      : null;

  // The list opens at the chosen option, and the arrow keys go on from it.
  const chosenIndex = useMemo(
    () =>
      multiple || searchTerm ? -1 : filteredOptions.findIndex((o) => o.value === currentValue),
    [multiple, searchTerm, filteredOptions, currentValue],
  );
  const from = highlightedIndex < 0 ? chosenIndex : highlightedIndex;
  const rows = useRows(filteredOptions.length, presence.mounted ? from : -1, listRef);
  if (!presence.mounted) rows.reset();

  // Only scroll the list, keeping the page and the combobox stationary.
  useEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>("[data-active]");
    if (isOpen && list && row) showRow(list, row);
  }, [highlightedIndex, isOpen]);
  useEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>("[aria-selected=true]");
    if (isOpen && !multiple && list && row) showRow(list, row);
  }, [isOpen, multiple]);

  const [loadingMore, setLoadingMore] = useState(false);
  const asked = useRef({ length: -1, failed: false });
  const loadMore = () => {
    const list = listRef.current;
    if (!onLoadMore || !isOpen || loadingMore || !list) return;
    if (asked.current.length === options.length || rows.to < filteredOptions.length) return;
    if (list.scrollHeight - list.scrollTop - list.clientHeight > 80) return;
    asked.current = { length: options.length, failed: false };
    const result = onLoadMore();
    if (!(result instanceof Promise)) return;
    setLoadingMore(true);
    result.then(
      () => setLoadingMore(false),
      (error: unknown) => {
        // the next scroll to the end tries again
        asked.current = { length: -1, failed: true };
        setLoadingMore(false);
        throw error;
      },
    );
  };
  // Options that do not fill the list cannot be scrolled: ask for more at once.
  const loadMoreRef = useLatest(loadMore);
  useEffect(() => {
    if (!isOpen) asked.current = { length: -1, failed: false };
    else if (!searchTerm && !loadingMore && !asked.current.failed) loadMoreRef.current();
  }, [isOpen, options.length, searchTerm, loadingMore, loadMoreRef]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (disabled || e.defaultPrevented || e.nativeEvent.isComposing) return;
      if (loading && e.key !== "Tab") return;
      // a button inside renderValue keeps its own keys
      if (innerControl(e)) return;

      switch (e.key) {
        case "Delete":
          if (!isOpen && !searchable && canClear) {
            e.preventDefault();
            handleClear(e);
          }
          break;
        case "ArrowDown":
        case "ArrowUp": {
          e.preventDefault();
          const step = e.key === "ArrowDown" ? 1 : -1;
          if (!isOpen) setIsOpen(true);
          else
            setHighlightedIndex((prev) =>
              nextEnabled(filteredOptions, prev < 0 ? chosenIndex : prev, step),
            );
          break;
        }
        case "Enter":
          e.preventDefault();
          if (isOpen && highlightedIndex >= 0) {
            const option = filteredOptions[highlightedIndex];
            if (!option.disabled) {
              handleSelect(option.value);
            }
          } else {
            setIsOpen(!isOpen);
          }
          break;
        case "Home":
        case "End":
          // in the search box these move the caret
          if (isOpen && !searchable && filteredOptions.length > 0) {
            e.preventDefault();
            setHighlightedIndex(nextEnabled(filteredOptions, -1, e.key === "Home" ? 1 : -1));
          }
          break;
        case "Escape":
          // Only the topmost open surface should consume this key.
          if (isOpen) e.preventDefault();
          setIsOpen(false);
          setSearchTerm("");
          break;
        case "Backspace":
          if (searchable && multiple && renderValue && !searchTerm && Array.isArray(currentValue))
            commit(currentValue.slice(0, -1));
          break;
        case "Tab": {
          // on to the header or footer, which come next for the eye too
          const next = isOpen && !e.shiftKey && tabStops(dropdownRef.current)[0];
          if (next) {
            e.preventDefault();
            next.focus();
          } else setIsOpen(false);
          break;
        }
      }
    },
    [
      disabled,
      loading,
      searchable,
      isOpen,
      highlightedIndex,
      chosenIndex,
      filteredOptions,
      handleSelect,
      canClear,
      handleClear,
      setIsOpen,
      multiple,
      renderValue,
      searchTerm,
      currentValue,
      commit,
    ],
  );

  /** Keys of the controls in the header and footer. */
  const handlePopupKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented) return;
    const field = searchable ? inputRef.current : comboboxRef.current;
    const stops = tabStops(e.currentTarget);
    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      field?.focus();
    } else if (e.key === "Tab" && e.target === stops[e.shiftKey ? 0 : stops.length - 1]) {
      // back to the field; going forward, the browser moves on from there
      field?.focus();
      if (e.shiftKey) e.preventDefault();
      else setIsOpen(false);
    }
  };

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        selectRef.current &&
        !selectRef.current.contains(target) &&
        !dropdownRef.current?.contains(target)
      ) {
        setIsOpen(false);
        setSearchTerm("");
        setHighlightedIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setIsOpen]);

  // A search starts from the top. When the options themselves change (more
  // arrive, or the parent writes them in a new array), the same one stays
  // highlighted. Adjusted during render rather than in an effect.
  const [prevList, setPrevList] = useState({ filteredOptions, searchTerm });
  if (prevList.filteredOptions !== filteredOptions) {
    setPrevList({ filteredOptions, searchTerm });
    const kept =
      prevList.searchTerm === searchTerm ? prevList.filteredOptions[highlightedIndex] : undefined;
    setHighlightedIndex(kept ? filteredOptions.findIndex((o) => o.value === kept.value) : -1);
  }

  const handleToggle = useCallback(
    (e: React.MouseEvent) => {
      if (disabled || loading || innerControl(e)) return;
      // searchable: the search box is the field itself, so keep focus in it
      if (searchable) inputRef.current?.focus();
      setIsOpen(!isOpen);
    },
    [disabled, loading, isOpen, searchable, setIsOpen],
  );

  // Width of the list; its position comes from useFloating.
  const getDropdownStyles = () => {
    const styles: React.CSSProperties = {
      ...floatStyle,
      maxHeight,
      maxWidth: "calc(100vw - 16px)",
    };
    const triggerWidth = fieldWidth ? `${fieldWidth}px` : undefined;
    if (dropdownWidth === "auto") {
      styles.minWidth = triggerWidth && `min(${triggerWidth}, calc(100vw - 16px))`;
      styles.width = "max-content";
      styles.maxWidth = "min(400px, calc(100vw - 16px))";
    } else if (typeof dropdownWidth === "number") {
      styles.width = `${dropdownWidth}px`;
    } else if (typeof dropdownWidth === "string" && dropdownWidth !== "full") {
      styles.width = dropdownWidth;
    } else {
      styles.width = triggerWidth;
    }
    return styles;
  };

  const labelColor = error
    ? "text-danger-600"
    : focused
      ? color === "primary"
        ? "text-primary-600"
        : color === "danger"
          ? "text-danger-600"
          : color === "success"
            ? "text-success-600"
            : color === "warning"
              ? "text-warning-600"
              : "text-default-700"
      : "text-default-600";
  const helperColor = error ? "text-danger-600" : "text-default-500";

  // Calculate select input width styles
  const getSelectStyles = () => {
    const styles: React.CSSProperties = {};
    if (minWidth) {
      styles.minWidth = typeof minWidth === "number" ? `${minWidth}px` : minWidth;
    }
    if (maxWidth) {
      styles.maxWidth = typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth;
    }
    return styles;
  };

  // ARIA for the combobox: the trigger itself, or the search box inside it
  const comboProps = {
    role: "combobox",
    onKeyDown: handleKeyDown,
    "aria-expanded": isOpen,
    "aria-haspopup": "listbox" as const,
    "aria-controls": isOpen ? listboxId : undefined,
    "aria-activedescendant":
      isOpen && highlightedIndex >= 0 ? optionId(highlightedIndex) : undefined,
    "aria-label": ariaLabel,
    "aria-labelledby": label && !ariaLabel ? labelId : undefined,
    "aria-describedby": describedBy(
      ariaDescribedBy,
      // the search box itself is empty beside a custom value
      describedBy(searchable && customValue ? valueId : undefined, helper ? helperId : undefined),
    ),
    "aria-invalid": error || undefined,
    "aria-required": isRequired || undefined,
    "aria-disabled": disabled || undefined,
    "aria-busy": loading || undefined,
    id: baseId,
  };

  // A listbox may hold only options, so with a header or footer it is the inner part.
  const framed = !!(dropdownHeader || dropdownFooter);
  const listProps = {
    id: listboxId,
    role: "listbox",
    "aria-label": ariaLabel,
    "aria-multiselectable": multiple,
    "aria-labelledby": label && !ariaLabel ? labelId : undefined,
    "aria-busy": loadingMore || undefined,
  };

  return (
    <div
      className={merge(`sb relative ${fullWidth ? "w-full" : ""}`, classNames?.base)}
      style={styles?.base}
      ref={selectRef}
    >
      {label && (
        // Not a <label>: it can't target the combobox div. The combobox is
        // named through aria-labelledby instead.
        <span
          id={labelId}
          className={merge(
            `block ${labelSize[size]} font-medium mb-1.5 ${labelColor}`,
            classNames?.label,
          )}
          style={styles?.label}
        >
          {label}
          {isRequired && (
            <span className="ms-1 text-danger-500" aria-hidden>
              *
            </span>
          )}
        </span>
      )}

      {/* keyboard and the combobox role live on this element itself, or on the
          inline input when searchable (comboProps); a click only opens and focuses */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div
        className={merge(
          `${sizeClasses[size]}
          ${searchable ? "cursor-text" : ""}
          ${fieldClasses(error ? "danger" : color, variant, focused || isOpen)}
          sb-field-focus ${variant === "underlined" ? "rounded-none" : "rounded-md"}
          transition-[opacity,transform] duration-150 hover:transition-[background-color,opacity,transform]
          ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
          ${fullWidth ? "w-full" : ""}
          flex items-center justify-between
          outline-none`,
          className,
          classNames?.trigger,
        )}
        style={{ ...getSelectStyles(), ...styles?.trigger }}
        onClick={handleToggle}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        ref={comboboxRef}
        {...(searchable ? {} : { ...comboProps, tabIndex: disabled ? -1 : 0 })}
      >
        <span
          className={merge(
            `flex-1 ${customValue ? "flex min-w-0 flex-wrap items-center gap-1" : "truncate"} ${displayValue ? "text-default-900" : "text-default-600"}`,
            classNames?.value,
          )}
          style={styles?.value}
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <Spin />
              <span className="truncate">{t("Loading...")}</span>
            </div>
          ) : searchable ? (
            <>
              {customValue && (
                <span id={valueId} className="contents">
                  {customValue}
                </span>
              )}
              <input
                ref={inputRef}
                {...comboProps}
                type="text"
                autoComplete="off"
                disabled={disabled}
                // open: what was typed (the current choice shows as the hint);
                // closed: the current choice
                value={isOpen ? searchTerm : customValue ? "" : displayValue}
                placeholder={customValue ? "" : isOpen && displayValue ? displayValue : placeholder}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  if (!isOpen) setIsOpen(true);
                }}
                className={`sb ${customValue ? "w-12 flex-1" : "w-full"} min-w-0 truncate bg-transparent p-0 text-inherit outline-none placeholder:text-default-500`}
              />
            </>
          ) : customValue ? (
            customValue
          ) : (
            <span className="truncate" title={displayValue}>
              {displayValue || placeholder}
            </span>
          )}
        </span>

        <div className="-my-1 flex items-center gap-1 flex-shrink-0">
          {canClear && (
            <button
              type="button"
              onClick={handleClear}
              className="sb sb-press sb-press-sm text-default-600 hover:text-foreground p-1 pointer-coarse:p-2! rounded hover:bg-default-100"
              tabIndex={-1}
              aria-label={t("Clear selection")}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}

          {canClear && <div className="w-px h-4 bg-default-300"></div>}

          {loading ? (
            <div className="flex items-center justify-center p-1">
              <Spin />
            </div>
          ) : (
            <div className="p-1">
              <svg
                className={`w-4 h-4 text-default-400 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          )}
        </div>
      </div>

      {presence.mounted && (
        <Portal>
          <div
            ref={dropdownRef}
            data-state={presence.state}
            inert={inert(!isOpen)}
            data-side={side}
            className={merge(
              "sb sb-float z-[1050] flex flex-col bg-content1 border border-default-200 rounded-lg shadow-xl overflow-hidden",
              dropdownClassName,
              classNames?.listbox,
            )}
            style={{ ...getDropdownStyles(), ...styles?.listbox }}
            {...(framed ? { onKeyDown: handlePopupKeyDown } : listProps)}
          >
            {dropdownHeader && <PopupPart>{dropdownHeader}</PopupPart>}
            <div
              className="relative min-h-0 flex-1 overflow-auto [overflow-anchor:none]"
              ref={listRef}
              onScroll={(e) => {
                rows.onScroll(e);
                loadMore();
              }}
              {...(framed ? listProps : {})}
            >
              {filteredOptions.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <svg
                    className="w-12 h-12 text-default-300 mx-auto mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0118 12a8 8 0 10-8 8 7.962 7.962 0 01-5.291-2z"
                    />
                  </svg>
                  <p className="sb text-default-500 text-sm">{noOptionsText}</p>
                </div>
              ) : (
                filteredOptions.slice(rows.from, rows.to).map((option, i) => {
                  const index = rows.from + i;
                  const isSelected = selectedValues
                    ? selectedValues.has(option.value)
                    : currentValue === option.value;
                  const isHighlighted = index === highlightedIndex;

                  return (
                    <div
                      key={option.value}
                      id={optionId(index)}
                      {...rows.position(index)}
                      data-active={isHighlighted || undefined}
                      className={merge(
                        `sb-press relative px-4 py-3 cursor-pointer flex items-start gap-3 group
                      ${
                        option.disabled
                          ? "opacity-50 cursor-not-allowed"
                          : "hover:bg-default-50 active:bg-default-100"
                      }
                      ${isSelected ? "bg-primary-50 text-primary-700" : "text-default-900"}
                      ${isHighlighted ? "bg-default-100" : ""}
                      ${isSelected ? "border-s-4 border-primary-500" : "border-s-4 border-transparent"}`,
                        classNames?.option,
                      )}
                      style={styles?.option}
                      onClick={() => !option.disabled && handleSelect(option.value)}
                      // keep focus (and the caret) in the field
                      onMouseDown={(e) => e.preventDefault()}
                      // Focus normally stays on the combobox (aria-activedescendant);
                      // if an option does get focus, Enter/Space choose it.
                      tabIndex={-1}
                      onKeyDown={(e) => {
                        if ((e.key === "Enter" || e.key === " ") && !option.disabled) {
                          e.preventDefault();
                          handleSelect(option.value);
                        }
                      }}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={option.disabled}
                    >
                      {option.icon && (
                        <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center mt-0.5">
                          {option.icon}
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm leading-5 wrap-anywhere">
                              {option.label}
                            </div>
                            {option.description && (
                              <div className="text-xs text-default-600 mt-1 leading-4 wrap-anywhere">
                                {option.description}
                              </div>
                            )}
                          </div>
                          {multiple && isSelected && (
                            <div className="flex-shrink-0 mt-0.5">
                              <svg
                                className="w-4 h-4 text-primary-500"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                          )}
                        </div>
                      </div>

                      {renderOption && (
                        <div className="flex-shrink-0">{renderOption(option, isSelected)}</div>
                      )}
                    </div>
                  );
                })
              )}
              {loadingMore && (
                <div role="presentation" className="flex justify-center py-3 text-default-400">
                  <Spin />
                </div>
              )}
            </div>
            {dropdownFooter && <PopupPart footer>{dropdownFooter}</PopupPart>}
          </div>
        </Portal>
      )}

      <FormValue
        name={name}
        value={
          Array.isArray(currentValue)
            ? currentValue.map(String)
            : currentValue == null
              ? ""
              : String(currentValue)
        }
        required={isRequired}
        disabled={disabled}
        onReset={() =>
          setInternalValue(
            multiple ? (defaultValue as (string | number)[]) || [] : (defaultValue ?? ""),
          )
        }
      />
      {helper && (
        <p
          id={helperId}
          className={merge(`sb mt-1 text-sm ${helperColor}`, classNames?.helper)}
          style={styles?.helper}
        >
          {helper}
        </p>
      )}
    </div>
  );
});

CustomSelect.displayName = "CustomSelect";

/**
 * Pick one or more options from a list: a styled popup with search, groups,
 * icons and multiple selection, or the browser's own select with `native`.
 */
const Select = forwardRef<HTMLElement, SelectProps>(function Select(props, ref) {
  if (!props.native || props.multiple) {
    const { native: _native, ...rest } = props;
    return <CustomSelect ref={ref as React.Ref<HTMLDivElement>} {...rest} />;
  }
  const {
    options,
    value,
    defaultValue,
    onChange,
    onValueChange,
    placeholder,
    label,
    description,
    errorMessage,
    invalid,
    required,
    disabled,
    size,
    variant,
    color,
    name,
    id,
    fullWidth,
    className,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
  } = props;
  const groups = new Map<string | undefined, SelectOption[]>();
  for (const option of options) {
    const group = groups.get(option.group);
    if (group) group.push(option);
    else groups.set(option.group, [option]);
  }
  const item = (o: SelectOption) => ({
    value: String(o.value),
    label: o.label,
    disabled: o.disabled,
  });
  const toValue = (v: string) => options.find((o) => String(o.value) === v)?.value ?? v;
  const str = (v: SelectProps["value"]) =>
    v === undefined || Array.isArray(v) ? undefined : String(v);
  return (
    <NativeSelect
      ref={ref as React.Ref<HTMLSelectElement>}
      options={[...groups].flatMap(([g, list]): NonNullable<NativeSelectProps["options"]> =>
        g ? [{ group: g, options: list.map(item) }] : list.map(item),
      )}
      value={str(value)}
      defaultValue={
        value === undefined ? (str(defaultValue) ?? (placeholder ? "" : undefined)) : undefined
      }
      onValueChange={(v) => {
        const next = toValue(v);
        onChange?.(next);
        if (onChange !== onValueChange) onValueChange?.(next);
      }}
      placeholder={placeholder}
      label={label}
      description={description}
      errorMessage={errorMessage}
      invalid={invalid}
      required={required}
      disabled={disabled}
      size={size ?? "md"}
      variant={
        variant === "faded" ||
        variant === "outlined" ||
        variant === "underlined" ||
        variant === "borderless"
          ? variant
          : "filled"
      }
      color={color}
      name={name}
      id={id}
      fullWidth={fullWidth}
      className={className}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
    />
  );
});
Select.displayName = "Select";

export default Select;
