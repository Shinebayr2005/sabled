/**
 * The option list shared by Combobox, Autocomplete and Mentions: a
 * role="listbox" of role="option" rows, driven by aria-activedescendant
 * from the text field (focus never leaves the field). Internal.
 */
import React, { useEffect, useRef } from "react";
import { showRow, useRows } from "./useRows";
import { cx, merge } from "./cx";
import { Icon } from "./icons";

import { fold, type ListOption } from "./options";
import { t, useWords } from "./locale";
export { fold, defaultFilter, toOption, type ListOption, type ListOptionInput } from "./options";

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

export { nextEnabled as step } from "./nextEnabled";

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
  style?: React.CSSProperties;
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
  emptyText = t("No results"),
  loading = false,
  renderOption,
  label,
  className,
  style,
  footer,
  fill = false,
}: OptionListProps) {
  useWords();
  const list = useRef<HTMLUListElement>(null);
  const rows = useRows(options.length, active, list);
  const hovered = useRef(-1);
  const activeValue = options[active]?.value;
  // The keyboard's row stays in view; one the mouse points at already is.
  useEffect(() => {
    const byMouse = hovered.current === active;
    hovered.current = -1;
    const row = list.current?.querySelector<HTMLElement>("[data-active]");
    if (byMouse || !list.current || !row) return;
    if (active === 0) list.current.scrollTop = 0;
    else showRow(list.current, row);
  }, [active, activeValue]);
  const headers = options.map((o, i) =>
    o.group && o.group !== options[i - 1]?.group ? o.group : null,
  );
  return (
    <ul
      ref={list}
      id={id}
      role="listbox"
      aria-label={label}
      aria-busy={loading || undefined}
      style={style}
      onScroll={rows.onScroll}
      className={merge(
        cx(
          "relative overflow-auto outline-none [overflow-anchor:none]",
          fill ? "min-h-0 flex-1 p-2" : "max-h-72 p-1",
        ),
        className,
      )}
    >
      {loading && (
        <li role="presentation" className="flex items-center gap-2 px-3 py-2 text-default-500">
          <span
            aria-hidden
            className="size-3.5 animate-spin rounded-full border-2 border-x-current border-b-current border-t-transparent"
          />
          {t("Loading…")}
        </li>
      )}
      {!loading && options.length === 0 && !footer && (
        <li role="presentation" className="px-3 py-2 text-default-500">
          {emptyText}
        </li>
      )}
      {options.slice(rows.from, rows.to).map((o, k) => {
        const i = rows.from + k;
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
              {...rows.position(i)}
              role="option"
              aria-selected={sel}
              aria-disabled={o.disabled || undefined}
              data-active={on || undefined}
              onMouseMove={() => {
                if (o.disabled || i === active) return;
                hovered.current = i;
                onHover(i);
              }}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => !o.disabled && onPick(o)}
              className={cx(
                "sb-press flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 select-none",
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
