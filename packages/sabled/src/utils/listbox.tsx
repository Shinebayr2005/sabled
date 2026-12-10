/**
 * The option list shared by Combobox, Autocomplete and Mentions: a
 * role="listbox" of role="option" rows, driven by aria-activedescendant
 * from the text field (focus never leaves the field). Internal.
 */
import React from "react";
import { cx } from "./cx";
import { Icon } from "./icons";

export interface ListOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  group?: string;
}
export type ListOptionInput = string | ListOption;

export const toOption = (o: ListOptionInput): ListOption =>
  typeof o === "string" ? { value: o, label: o } : o;

/** Default filter: case- and accent-insensitive "contains". */
export const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export const defaultFilter = (o: ListOption, q: string) =>
  fold(o.label).includes(fold(q)) || fold(o.value).includes(fold(q));

/** Wrap the first match of `q` in <mark>. */
export function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const i = fold(text).indexOf(fold(query));
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-semibold text-inherit">
        {text.slice(i, i + query.length)}
      </mark>
      {text.slice(i + query.length)}
    </>
  );
}

/** Next enabled index in a direction, wrapping. */
export function step(options: ListOption[], from: number, dir: 1 | -1) {
  const n = options.length;
  if (!n) return -1;
  for (let k = 1; k <= n; k++) {
    const i = (((from + dir * k) % n) + n) % n;
    if (!options[i].disabled) return i;
  }
  return -1;
}

export interface OptionListProps {
  id: string;
  options: ListOption[];
  active: number;
  selected?: (o: ListOption) => boolean;
  query?: string;
  onPick: (o: ListOption) => void;
  onHover: (i: number) => void;
  emptyText?: React.ReactNode;
  loading?: boolean;
  renderOption?: (o: ListOption, state: { active: boolean; selected: boolean }) => React.ReactNode;
  label?: string;
  className?: string;
  /** Extra row at the end, e.g. "Create “foo”". */
  footer?: React.ReactNode;
  /** Grow to fill a flex column instead of capping the height. */
  fill?: boolean;
}

export const optionId = (listId: string, i: number) => `${listId}-o${i}`;

export function OptionList({
  id,
  options,
  active,
  selected,
  query = "",
  onPick,
  onHover,
  emptyText = "No results",
  loading = false,
  renderOption,
  label,
  className,
  footer,
  fill = false,
}: OptionListProps) {
  const headers = options.map((o, i) =>
    o.group && o.group !== options[i - 1]?.group ? o.group : null,
  );
  return (
    <ul
      id={id}
      role="listbox"
      aria-label={label}
      aria-busy={loading || undefined}
      className={cx(
        "overflow-auto outline-none",
        fill ? "min-h-0 flex-1 p-2" : "max-h-72 p-1",
        className,
      )}
    >
      {loading && (
        <li role="presentation" className="flex items-center gap-2 px-3 py-2 text-default-500">
          <span
            aria-hidden
            className="size-3.5 animate-spin rounded-full border-2 border-x-current border-b-current border-t-transparent"
          />
          Loading…
        </li>
      )}
      {!loading && options.length === 0 && !footer && (
        <li role="presentation" className="px-3 py-2 text-default-500">
          {emptyText}
        </li>
      )}
      {options.map((o, i) => {
        const header = headers[i];
        const on = i === active;
        const sel = selected?.(o) ?? false;
        return (
          <React.Fragment key={o.value}>
            {header && (
              <li
                role="presentation"
                className="px-3 pt-2 pb-1 text-xs font-semibold text-default-500"
              >
                {header}
              </li>
            )}
            {/* Keyboard goes through the text field (aria-activedescendant). */}
            {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events */}
            <li
              id={optionId(id, i)}
              role="option"
              aria-selected={sel}
              aria-disabled={o.disabled || undefined}
              data-active={on || undefined}
              onMouseMove={() => !o.disabled && i !== active && onHover(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => !o.disabled && onPick(o)}
              className={cx(
                "flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 select-none",
                on && "bg-default-100",
                o.disabled && "cursor-not-allowed opacity-50",
              )}
            >
              {renderOption ? (
                renderOption(o, { active: on, selected: sel })
              ) : (
                <>
                  {o.icon && <span className="shrink-0 text-default-500">{o.icon}</span>}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">
                      <Highlight text={o.label} query={query} />
                    </span>
                    {o.description && (
                      <span className="truncate text-xs text-default-500">{o.description}</span>
                    )}
                  </span>
                  {sel && <Icon name="check" size={16} className="shrink-0 text-primary" />}
                </>
              )}
            </li>
          </React.Fragment>
        );
      })}
      {footer}
    </ul>
  );
}
