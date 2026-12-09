import "../../styles/base.css";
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
import { useFormField } from "../form/context";
import { useLatest } from "../../hooks/useLatest";
import { toLegacySize, type SbLegacySize, type SbSize } from "../../utils/props";
import Portal from "../../utils/Portal";
import { useAnchorRect } from "../../hooks/useAnchorRect";
import { legacySize, renamed, renamedValue } from "../../utils/deprecate";
import { SELECT_RENAMES } from "../../utils/renames";

interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  group?: string;
  description?: string;
  icon?: React.ReactNode;
}

/** Inner parts of Select that `classNames` can style. */
export type SelectSlot = "base" | "label" | "trigger" | "value" | "listbox" | "option" | "helper";

export type SelectVariant = "outlined" | "filled" | "underlined" | "borderless";
/** Old SelectVariant values, accepted until 1.0. */
type LegacySelectVariant = "standard" | "ghost";

export interface SelectProps {
  /** Extra classes for inner parts (`className` styles the trigger). */
  classNames?: Partial<Record<SelectSlot, string>>;
  options: SelectOption[];
  value?: string | number | (string | number)[];
  defaultValue?: string | number | (string | number)[];
  onChange?: (value: string | number | (string | number)[]) => void;
  placeholder?: string;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  /** @deprecated Use `invalid`. Removed in 1.0. */
  error?: boolean;
  /** Marks the field as invalid: red styling and `aria-invalid`. */
  invalid?: boolean;
  /** @deprecated Use `invalid`. Removed in 1.0. */
  isInvalid?: boolean;
  size?: SbSize | SbLegacySize;
  /** Border (default), tinted background, underline only, or no border. */
  variant?: SelectVariant | LegacySelectVariant;
  color?: "default" | "primary" | "secondary" | "success" | "warning" | "danger";
  label?: string;
  /** Help text under the field. */
  description?: string;
  /** @deprecated Use `description`. Removed in 1.0. */
  helperText?: string;
  /** Shown under the field when `invalid`. */
  errorMessage?: string;
  /** @deprecated Use `errorMessage`. Removed in 1.0. */
  errorText?: string;
  /** Form name; the selected value(s) are submitted under it. */
  name?: string;
  /** Must have a value before a `<Form>` submits. */
  required?: boolean;
  /** @deprecated Use `required`. Removed in 1.0. */
  isRequired?: boolean;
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
  /** With `multiple`: how many selected labels to show before "+N". */
  maxTagCount?: number;
}

const Select = forwardRef<HTMLDivElement, SelectProps>(function Select(
  {
    options,
    value,
    defaultValue,
    onChange,
    placeholder = "Select an option...",
    disabled: rawDisabledProp = false,
    isDisabled: legacyIsDisabled,
    error: legacyError,
    invalid: rawIsInvalidProp = false,
    isInvalid: legacyIsInvalid,
    size: sizeProp = "md",
    variant: rawVariant = "outlined",
    color = "default",
    label,
    description,
    helperText: legacyHelperText,
    errorMessage,
    errorText: legacyErrorText,
    name,
    required: rawIsRequired = false,
    isRequired: legacyIsRequired,
    fullWidth = false,
    searchable = false,
    clearable = false,
    multiple = false,
    loading = false,
    maxHeight = 240,
    dropdownWidth = "auto",
    placement = "auto",
    renderOption,
    noOptionsText = "No options found",
    className = "",
    dropdownClassName = "",
    classNames,
    minWidth = 100,
    maxWidth = "100%",
    id,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    onValueChange,
    onOpenChange,
    maxTagCount,
  },
  ref,
) {
  const disabledProp = renamed(
    "Select",
    "isDisabled",
    "disabled",
    legacyIsDisabled,
    rawDisabledProp,
  );
  const isInvalidProp = renamed(
    "Select",
    "error",
    "invalid",
    legacyError,
    renamed("Select", "isInvalid", "invalid", legacyIsInvalid, rawIsInvalidProp),
  );
  const isRequired = renamed("Select", "isRequired", "required", legacyIsRequired, rawIsRequired);
  const helperText = renamed("Select", "helperText", "description", legacyHelperText, description);
  const size = toLegacySize<SbLegacySize>(legacySize("Select", sizeProp));
  const variant = renamedValue<SelectVariant, LegacySelectVariant>(
    "Select",
    "variant",
    rawVariant,
    SELECT_RENAMES,
  );
  const disabled = disabledProp;
  const field = useFormField(name);
  const clearField = useLatest(field.clear);
  const isInvalid = isInvalidProp || !!field.error;
  const errorText =
    field.error ?? renamed("Select", "errorText", "errorMessage", legacyErrorText, errorMessage);
  const error = isInvalid;
  // Determine if component is controlled
  const isControlled = value !== undefined;

  const [isOpen, setIsOpen] = useState(false);
  const onOpenChangeRef = useLatest(onOpenChange);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current === isOpen) return;
    wasOpen.current = isOpen;
    onOpenChangeRef.current?.(isOpen);
  }, [isOpen, onOpenChangeRef]);
  const [internalValue, setInternalValue] = useState(() => {
    if (multiple) {
      return (defaultValue as (string | number)[]) || [];
    }
    return defaultValue || "";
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
  const optionId = (index: number) => `${baseId}-option-${index}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const anchorRect = useAnchorRect(comboboxRef, isOpen);
  // Open upwards when there isn't room below (placement "auto"), derived from
  // the trigger's position on every render instead of stored in state.
  const dropdownPosition: "top" | "bottom" =
    placement !== "auto"
      ? placement
      : anchorRect &&
          window.innerHeight - anchorRect.bottom < maxHeight &&
          anchorRect.top > window.innerHeight - anchorRect.bottom
        ? "top"
        : "bottom";

  // Get current value (controlled or uncontrolled)
  const currentValue = isControlled ? value : internalValue;

  // Memoized filtered options
  const filteredOptions = useMemo(() => {
    if (!searchable || !searchTerm) return options;
    return options.filter((option) =>
      option.label.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [options, searchable, searchTerm]);

  // Get selected option(s)
  const selectedOption = useMemo(() => {
    if (multiple) {
      const values = Array.isArray(currentValue) ? currentValue : [];
      return options.filter((option) => values.indexOf(option.value) !== -1);
    }
    return options.find((option) => option.value === currentValue);
  }, [options, currentValue, multiple]);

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
      return `${selectedOption[0].label} and ${selectedOption.length - 1} others`;
    }
    return selectedOption ? (selectedOption as SelectOption).label : "";
  }, [selectedOption, multiple, maxTagCount]);

  const sizeClasses = {
    small: "px-3 py-2 text-sm min-h-[36px]",
    medium: "px-4 py-3 text-base min-h-[44px]",
    large: "px-5 py-4 text-lg min-h-[52px]",
  };

  const getColorClasses = () => {
    const baseColor = error ? "danger" : color;

    const colorMap = {
      default: {
        outlined: `border-default-300 focus:border-default-500 focus:ring-default-500/20`,
        filled: `bg-default-100 focus:bg-default-50 border-default-300`,
        underlined: `border-b-default-300 focus:border-b-default-500`,
        borderless: `border-transparent focus:border-default-300 focus:ring-default-500/20`,
      },
      primary: {
        outlined: `border-default-300 focus:border-primary-500 focus:ring-primary-500/20`,
        filled: `bg-primary-50 focus:bg-primary-50 border-primary-200 focus:border-primary-500`,
        underlined: `border-b-default-300 focus:border-b-primary-500`,
        borderless: `border-transparent focus:border-primary-300 focus:ring-primary-500/20`,
      },
      secondary: {
        outlined: `border-default-300 focus:border-secondary-500 focus:ring-secondary-500/20`,
        filled: `bg-secondary-50 focus:bg-secondary-50 border-secondary-200 focus:border-secondary-500`,
        underlined: `border-b-default-300 focus:border-b-secondary-500`,
        borderless: `border-transparent focus:border-secondary-300 focus:ring-secondary-500/20`,
      },
      danger: {
        outlined: `border-danger-300 focus:border-danger-500 focus:ring-danger-500/20`,
        filled: `bg-danger-50 focus:bg-danger-50 border-danger-300`,
        underlined: `border-b-danger-300 focus:border-b-danger-500`,
        borderless: `border-transparent focus:border-danger-300 focus:ring-danger-500/20`,
      },
      success: {
        outlined: `border-success-300 focus:border-success-500 focus:ring-success-500/20`,
        filled: `bg-success-50 focus:bg-success-50 border-success-300`,
        underlined: `border-b-success-300 focus:border-b-success-500`,
        borderless: `border-transparent focus:border-success-300 focus:ring-success-500/20`,
      },
      warning: {
        outlined: `border-warning-300 focus:border-warning-500 focus:ring-warning-500/20`,
        filled: `bg-warning-50 focus:bg-warning-50 border-warning-300`,
        underlined: `border-b-warning-300 focus:border-b-warning-500`,
        borderless: `border-transparent focus:border-warning-300 focus:ring-warning-500/20`,
      },
    };

    return colorMap[baseColor][variant];
  };

  const getVariantClasses = () => {
    const baseClasses = "transition-all duration-200 ease-in-out";

    switch (variant) {
      case "outlined":
        return `${baseClasses} border rounded-lg focus:ring-2 focus:ring-opacity-20 shadow-sm hover:shadow-md`;
      case "filled":
        return `${baseClasses} border border-transparent rounded-lg focus:ring-2 focus:ring-opacity-20 shadow-sm`;
      case "underlined":
        return `${baseClasses} border-0 border-b-2 rounded-none bg-transparent focus:ring-0`;
      case "borderless":
        return `${baseClasses} border rounded-lg focus:ring-2 focus:ring-opacity-20 bg-transparent hover:bg-default-50`;
      default:
        return baseClasses;
    }
  };

  const handleSelect = useCallback(
    (optionValue: string | number) => {
      let newValue: string | number | (string | number)[];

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

      if (!isControlled) {
        setInternalValue(newValue);
      }

      setSearchTerm("");
      setHighlightedIndex(-1);
      clearField.current();
      onChange?.(newValue);
      onValueChange?.(newValue);
    },
    [currentValue, multiple, isControlled, onChange, onValueChange, clearField],
  );

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (disabled) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          if (!isOpen) {
            setIsOpen(true);
          } else {
            setHighlightedIndex((prev) => (prev < filteredOptions.length - 1 ? prev + 1 : 0));
          }
          break;
        case "ArrowUp":
          e.preventDefault();
          if (!isOpen) {
            setIsOpen(true);
          } else {
            setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : filteredOptions.length - 1));
          }
          break;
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
          if (isOpen && filteredOptions.length > 0) {
            e.preventDefault();
            setHighlightedIndex(e.key === "Home" ? 0 : filteredOptions.length - 1);
          }
          break;
        case "Escape":
          setIsOpen(false);
          setSearchTerm("");
          break;
        case "Tab":
          setIsOpen(false);
          break;
      }
    },
    [disabled, isOpen, highlightedIndex, filteredOptions, handleSelect],
  );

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
  }, []);

  // Reset the highlighted option when the visible options change (search,
  // new options), adjusting state during render rather than in an effect.
  const [prevFiltered, setPrevFiltered] = useState(filteredOptions);
  if (prevFiltered !== filteredOptions) {
    setPrevFiltered(filteredOptions);
    setHighlightedIndex(-1);
  }

  const handleClear = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const newValue = multiple ? [] : "";

      if (!isControlled) {
        setInternalValue(newValue);
      }

      clearField.current();
      onChange?.(newValue);
      onValueChange?.(newValue);
    },
    [multiple, isControlled, onChange, onValueChange, clearField],
  );

  const handleToggle = useCallback(() => {
    if (!disabled) {
      setIsOpen(!isOpen);
      if (!isOpen && searchable) {
        // Focus search input when opening
        setTimeout(() => inputRef.current?.focus(), 0);
      }
    }
  }, [disabled, isOpen, searchable]);

  // Check if option is selected
  const isOptionSelected = useCallback(
    (optionValue: string | number) => {
      if (multiple) {
        const values = Array.isArray(currentValue) ? currentValue : [];
        return values.indexOf(optionValue) !== -1;
      }
      return currentValue === optionValue;
    },
    [currentValue, multiple],
  );

  const hasValue = multiple
    ? Array.isArray(currentValue) && currentValue.length > 0
    : Boolean(currentValue);

  // Calculate dropdown positioning and width
  const getDropdownStyles = () => {
    // Portalled to <body> and positioned against the trigger, so it can't be
    // clipped by overflow-hidden ancestors (cards, tables, modals).
    const styles: React.CSSProperties = { maxHeight, position: "fixed" };
    const triggerWidth = anchorRect ? `${anchorRect.width}px` : undefined;

    if (anchorRect) {
      styles.left = anchorRect.left;
      if (dropdownPosition === "top") {
        styles.bottom = window.innerHeight - anchorRect.top + 4;
      } else {
        styles.top = anchorRect.bottom + 4;
      }
    } else {
      styles.visibility = "hidden";
    }

    // Handle width
    if (dropdownWidth === "auto") {
      styles.minWidth = triggerWidth;
      styles.width = "max-content";
      styles.maxWidth = "400px";
    } else if (typeof dropdownWidth === "number") {
      styles.width = `${dropdownWidth}px`;
    } else if (typeof dropdownWidth === "string" && dropdownWidth !== "full") {
      styles.width = dropdownWidth;
    } else {
      styles.width = triggerWidth;
    }

    return styles;
  };

  // Get search input styling to match the Input component exactly
  const getSearchInputClasses = () => {
    // Use Input component's sizing system
    const sizeClasses = {
      small: {
        input: "px-3 py-1.5 text-sm min-h-8",
        startPadding: "pl-9",
        endPadding: "pr-9",
      },
      medium: {
        input: "px-3 py-2 text-sm min-h-10",
        startPadding: "pl-10",
        endPadding: "pr-10",
      },
      large: {
        input: "px-4 py-3 text-base min-h-12",
        startPadding: "pl-12",
        endPadding: "pr-12",
      },
    };

    // Use Input component's radius system
    const radiusClasses = {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      full: "rounded-full",
    };

    // The search input borrows Input's classes (keyed by its internal look names)
    const variantMapping: Record<SelectVariant, "flat" | "faded" | "bordered" | "underlined"> = {
      outlined: "flat",
      filled: "faded",
      underlined: "underlined",
      borderless: "bordered",
    };

    const inputVariant = variantMapping[variant] || "flat";
    const currentColor = error ? "danger" : color;

    // Input component's color classes
    const colorClasses: Record<string, Record<string, string>> = {
      default: {
        flat: "bg-default-100 hover:bg-default-200 border-transparent focus:bg-content1 focus:border-default-400",
        faded: "bg-default-50 border-default-200 focus:border-default-400 focus:bg-content1",
        bordered: "bg-transparent border-default-300 focus:border-default-400",
        underlined:
          "bg-transparent border-b-2 border-default-300 rounded-none focus:border-default-400",
      },
      primary: {
        flat: "bg-primary/5 hover:bg-primary/10 border-transparent focus:bg-content1 focus:border-primary",
        faded: "bg-primary/5 border-primary/20 focus:border-primary focus:bg-content1",
        bordered: "bg-transparent border-primary/30 focus:border-primary",
        underlined: "bg-transparent border-b-2 border-primary/30 rounded-none focus:border-primary",
      },
      secondary: {
        flat: "bg-secondary-50 hover:bg-secondary-100 border-transparent focus:bg-content1 focus:border-secondary-500",
        faded: "bg-secondary-50 border-secondary-200 focus:border-secondary-500 focus:bg-content1",
        bordered: "bg-transparent border-secondary-300 focus:border-secondary-500",
        underlined:
          "bg-transparent border-b-2 border-secondary-300 rounded-none focus:border-secondary-500",
      },
      success: {
        flat: "bg-success-50 hover:bg-success-100 border-transparent focus:bg-content1 focus:border-success-500",
        faded: "bg-success-50 border-success-200 focus:border-success-500 focus:bg-content1",
        bordered: "bg-transparent border-success-300 focus:border-success-500",
        underlined:
          "bg-transparent border-b-2 border-success-300 rounded-none focus:border-success-500",
      },
      warning: {
        flat: "bg-warning-50 hover:bg-warning-100 border-transparent focus:bg-content1 focus:border-warning-500",
        faded: "bg-warning-50 border-warning-200 focus:border-warning-500 focus:bg-content1",
        bordered: "bg-transparent border-warning-300 focus:border-warning-500",
        underlined:
          "bg-transparent border-b-2 border-warning-300 rounded-none focus:border-warning-500",
      },
      danger: {
        flat: "bg-danger-50 hover:bg-danger-100 border-transparent focus:bg-content1 focus:border-danger-500",
        faded: "bg-danger-50 border-danger-200 focus:border-danger-500 focus:bg-content1",
        bordered: "bg-transparent border-danger-300 focus:border-danger-500",
        underlined:
          "bg-transparent border-b-2 border-danger-300 rounded-none focus:border-danger-500",
      },
    };

    // Input component's focus ring classes
    const focusRingClasses: Record<string, string> = {
      default: "focus:ring-default-500/20",
      primary: "focus:ring-primary/20",
      secondary: "focus:ring-secondary-500/20",
      success: "focus:ring-success-500/20",
      warning: "focus:ring-warning-500/20",
      danger: "focus:ring-danger-500/20",
    };

    return `
      w-full
      font-medium
      placeholder-default-500
      transition-all duration-200
      focus:outline-none focus:ring-2 focus:ring-offset-0
      disabled:opacity-50 disabled:cursor-not-allowed
      ${sizeClasses[size].input}
      ${sizeClasses[size].startPadding}
      ${searchTerm ? sizeClasses[size].endPadding : ""}
      ${inputVariant !== "underlined" ? radiusClasses.md : ""}
      ${colorClasses[currentColor]?.[inputVariant] || colorClasses.default.flat}
      ${focusRingClasses[currentColor] || focusRingClasses.default}
    `
      .replace(/\s+/g, " ")
      .trim();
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

  return (
    <div
      className={`sb relative ${fullWidth ? "w-full" : "inline-block"} ${classNames?.base ?? ""}`}
      ref={selectRef}
    >
      {label && (
        // Not a <label>: it can't target the combobox div. The combobox is
        // named through aria-labelledby instead.
        <span
          id={labelId}
          className={`block text-sm font-medium mb-2 ${labelColor} transition-colors duration-200 ${classNames?.label ?? ""}`}
        >
          {label}
          {isRequired && (
            <span className="ml-1 text-danger-500" aria-hidden>
              *
            </span>
          )}
        </span>
      )}

      <div
        className={`
          ${sizeClasses[size]}
          ${getVariantClasses()}
          ${getColorClasses()}
          ${disabled ? "opacity-50 cursor-not-allowed bg-default-50" : "cursor-pointer"}
          ${fullWidth ? "w-full" : ""}
          flex items-center justify-between
          outline-none
          ${className}
          ${classNames?.trigger ?? ""}
        `}
        style={getSelectStyles()}
        onClick={handleToggle}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={handleKeyDown}
        tabIndex={disabled ? -1 : 0}
        ref={comboboxRef}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={isOpen ? listboxId : undefined}
        aria-activedescendant={
          isOpen && highlightedIndex >= 0 ? optionId(highlightedIndex) : undefined
        }
        aria-label={ariaLabel}
        aria-labelledby={label && !ariaLabel ? labelId : undefined}
        aria-describedby={
          [ariaDescribedBy, helperText || errorText ? helperId : undefined]
            .filter(Boolean)
            .join(" ") || undefined
        }
        aria-invalid={error || undefined}
        aria-required={isRequired || undefined}
        aria-disabled={disabled || undefined}
        id={baseId}
      >
        <span
          className={`flex-1 truncate ${displayValue ? "text-default-900" : "text-default-600"} ${classNames?.value ?? ""}`}
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <svg
                className="w-4 h-4 animate-spin text-default-400"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <span className="truncate">Loading...</span>
            </div>
          ) : (
            <span className="truncate" title={displayValue}>
              {displayValue || placeholder}
            </span>
          )}
        </span>

        <div className="flex items-center gap-1 flex-shrink-0">
          {clearable && hasValue && !loading && (
            <button
              onClick={handleClear}
              className="sb text-default-400 hover:text-default-600 transition-colors p-1 rounded hover:bg-default-100"
              tabIndex={-1}
              aria-label="Clear selection"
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

          {clearable && hasValue && !loading && <div className="w-px h-4 bg-default-300"></div>}

          {loading ? (
            <div className="flex items-center justify-center p-1">
              <svg
                className="w-4 h-4 animate-spin text-default-400"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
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

      {isOpen && (
        <Portal>
          <div
            ref={dropdownRef}
            className={`sb z-[1050] bg-content1 border border-default-200 rounded-lg shadow-xl overflow-hidden backdrop-blur-sm transform transition-all duration-200 ease-out ${
              isOpen ? "opacity-100 translate-y-0 scale-100" : "opacity-0 -translate-y-1 scale-95"
            } ${dropdownClassName} ${classNames?.listbox ?? ""}`}
            style={getDropdownStyles()}
            id={listboxId}
            role="listbox"
            aria-multiselectable={multiple}
            aria-labelledby={label ? labelId : undefined}
          >
            {searchable && (
              <div className="p-3 border-b border-default-100 bg-default-50/30">
                <div className="relative flex items-center">
                  <div
                    className={`absolute left-3 flex items-center justify-center text-default-500 pointer-events-none z-10 ${
                      size === "small" ? "text-sm" : size === "medium" ? "text-sm" : "text-base"
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Search options..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`sb ${getSearchInputClasses()}`}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                        handleKeyDown(e);
                      }
                    }}
                  />
                  {searchTerm && (
                    <div className="absolute right-3 flex items-center justify-center z-10">
                      <button
                        type="button"
                        onClick={() => setSearchTerm("")}
                        className={`sb ${size === "small" ? "text-sm" : size === "medium" ? "text-sm" : "text-base"} text-default-400 hover:text-default-600 transition-colors p-0.5 rounded flex items-center justify-center`}
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <line x1="18" y1="6" x2="6" y2="18"></line>
                          <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div
              className="overflow-auto"
              style={{ maxHeight: maxHeight - (searchable ? 70 : 0) }}
              ref={listRef}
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
                filteredOptions.map((option, index) => {
                  const isSelected = isOptionSelected(option.value);
                  const isHighlighted = index === highlightedIndex;

                  return (
                    <div
                      key={option.value}
                      id={optionId(index)}
                      className={`
                      relative px-4 py-3 cursor-pointer transition-all duration-150 flex items-start gap-3 group
                      ${
                        option.disabled
                          ? "opacity-50 cursor-not-allowed"
                          : "hover:bg-default-50 active:bg-default-100"
                      }
                      ${isSelected ? "bg-primary-50 text-primary-700" : "text-default-900"}
                      ${isHighlighted ? "bg-default-100" : ""}
                      ${isSelected ? "border-l-4 border-primary-500" : "border-l-4 border-transparent"}
                      ${classNames?.option ?? ""}
                    `}
                      onClick={() => !option.disabled && handleSelect(option.value)}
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
                            <div className="font-medium text-sm leading-5 break-words">
                              {option.label}
                            </div>
                            {option.description && (
                              <div className="text-xs text-default-500 mt-1 leading-4 break-words">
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
            </div>
          </div>
        </Portal>
      )}

      {name && multiple && Array.isArray(currentValue)
        ? currentValue.map((v) => <input key={String(v)} type="hidden" name={name} value={v} />)
        : null}
      {(name || isRequired) && (
        // invisible stand-in the browser can validate (required) and submit
        <input
          tabIndex={-1}
          aria-hidden
          name={multiple ? undefined : name}
          required={isRequired}
          disabled={disabled}
          value={Array.isArray(currentValue) ? currentValue.join(",") : String(currentValue ?? "")}
          onChange={() => {}}
          className="pointer-events-none absolute bottom-0 left-0 h-px w-px opacity-0"
        />
      )}
      {(helperText || errorText) && (
        <p id={helperId} className={`sb mt-1 text-sm ${helperColor} ${classNames?.helper ?? ""}`}>
          {error && errorText ? errorText : helperText}
        </p>
      )}
    </div>
  );
});

Select.displayName = "Select";

export default Select;
