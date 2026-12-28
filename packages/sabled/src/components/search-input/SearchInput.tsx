import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useRef } from "react";
import Input, { type InputProps } from "../input/Input";
import { Icon } from "../../utils/icons";
import { cx } from "../../utils/cx";
import { t, useWords } from "../../utils/locale";

export interface SearchInputProps extends Omit<InputProps, "type" | "startContent"> {
  /** Called on Enter, on the search button and when cleared (with ""). */
  onSearch?: (value: string) => void;
  /** Show a search button at the end; a string sets its text. */
  searchButton?: boolean | string;
  /** Spinner in place of the search icon while results load. */
  loading?: boolean;
  /** Shortcut hint shown at the end, e.g. "/" or "⌘K". */
  shortcut?: string;
}

/** A search field: magnifier icon, Enter to search, clear button, optional search button. */
const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      onSearch,
      searchButton = false,
      loading = false,
      shortcut,
      clearable = true,
      onKeyDown,
      onClear,
      endContent,
      placeholder = t("Search…"),
      ...props
    },
    ref,
  ) => {
    useWords();
    const input = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => input.current!, []);
    const run = () => onSearch?.(input.current?.value ?? "");
    const icon = loading ? (
      <span
        aria-hidden
        className="size-4 animate-spin rounded-full border-2 border-x-current border-b-current border-t-transparent"
      />
    ) : (
      <Icon name="search" size={16} />
    );
    return (
      <Input
        ref={input}
        type="search"
        role="searchbox"
        placeholder={placeholder}
        clearable={clearable}
        aria-busy={loading || undefined}
        startContent={icon}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (!e.defaultPrevented && e.key === "Enter" && !e.nativeEvent.isComposing) run();
        }}
        onClear={() => {
          onClear?.();
          onSearch?.("");
        }}
        endContent={
          endContent ??
          (searchButton ? (
            <button
              type="button"
              disabled={props.disabled}
              onClick={run}
              aria-label={typeof searchButton === "string" ? undefined : t("Search")}
              className={cx(
                "sb-press sb -me-1.5 inline-flex h-7 pointer-coarse:h-8! items-center justify-center rounded-md bg-primary px-2.5 text-xs font-medium text-primary-foreground enabled:hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
              )}
            >
              {typeof searchButton === "string" ? searchButton : <Icon name="search" size={14} />}
            </button>
          ) : shortcut ? (
            <kbd className="rounded border border-default-200 px-1.5 font-sans text-xs text-default-500">
              {shortcut}
            </kbd>
          ) : undefined)
        }
        {...props}
      />
    );
  },
);
SearchInput.displayName = "SearchInput";
export default SearchInput;
