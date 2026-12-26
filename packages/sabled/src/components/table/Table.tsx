import "../../styles/base.css";
import "./styles.css";
import React, { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Checkbox from "../checkbox/Checkbox";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { useLatest } from "../../hooks/useLatest";

export type SortDirection = "ascending" | "descending";

export interface SortDescriptor {
  column: string;
  direction: SortDirection;
}

export interface TableColumn<T> {
  /** Unique id; also the field read from each row unless `dataIndex` or `render` say otherwise. */
  key: string;
  title: React.ReactNode;
  /** Field of the row to show and sort by (defaults to `key`). */
  dataIndex?: keyof T;
  /** Draw the cell yourself. */
  render?: (row: T, index: number) => React.ReactNode;
  /** Let people sort by this column (compares the field's values). */
  sortable?: boolean;
  /** Custom compare for sorting; makes the column sortable. */
  sorter?: (a: T, b: T) => number;
  align?: "start" | "center" | "end";
  /** CSS width, e.g. 120 or "30%". */
  width?: number | string;
  pinned?: boolean;
}

/** Inner parts of Table that `classNames` can style. */
export type TableSlot = "wrapper" | "table" | "thead" | "th" | "tbody" | "tr" | "td" | "empty";

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  /** Field (or function) giving each row a unique key. Defaults to `key`, then `id`. */
  rowKey?: keyof T | ((row: T) => string);
  /** Names the table for screen readers (or use `caption`). */
  "aria-label"?: string;
  /** A visible title above the table. */
  caption?: React.ReactNode;
  /** Controlled sort. */
  sortDescriptor?: SortDescriptor | null;
  defaultSortDescriptor?: SortDescriptor | null;
  onSortChange?: (sort: SortDescriptor) => void;
  /**
   * Don't sort `data` here: you sort it (e.g. on the server) in `onSortChange`.
   * Needed with paging too, since the table only sorts the rows it is given.
   */
  manualSort?: boolean;
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  /** Rows that can't be selected. */
  disabledKeys?: string[];
  /** Called when a row is clicked (when rows aren't selectable) or Enter is pressed on it. */
  onRowAction?: (key: string, row: T) => void;
  loading?: boolean;
  /** Shown when there are no rows. */
  emptyContent?: React.ReactNode;
  striped?: boolean;
  compact?: boolean;
  /** Keep the header visible while the rows scroll (give the table a max height). */
  stickyHeader?: boolean;
  /** Drop the card around the table. */
  removeWrapper?: boolean;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<TableSlot, string>>;
  styles?: Partial<Record<TableSlot, React.CSSProperties>>;
}

const alignClass = { start: "text-start", center: "text-center", end: "text-end" };

let collator: Intl.Collator | undefined;
const compare = (a: unknown, b: unknown) => {
  if (a == null) return b == null ? 0 : 1; // empty values last
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  collator ??= new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  return collator.compare(String(a), String(b));
};

const SortIcon = ({ direction }: { direction?: SortDirection }) => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden className="shrink-0">
    <path
      d="M5 6.5L8 3.5l3 3"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={direction === "descending" ? 0.3 : 1}
    />
    <path
      d="M5 9.5l3 3 3-3"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={direction === "ascending" ? 0.3 : 1}
    />
  </svg>
);

const cellValue = <T,>(row: T, col: TableColumn<T>) =>
  (row as Record<string, unknown>)[(col.dataIndex as string) ?? col.key];

interface TableRowProps<T> {
  row: T;
  index: number;
  rowKey: string;
  label: string;
  selectionMode: "none" | "single" | "multiple";
  selected: boolean;
  disabled: boolean;
  interactive: boolean;
  actionable: boolean;
  groupName: string;
  columns: TableColumn<T>[];
  cellStyles: React.CSSProperties[];
  cellPad: string;
  striped: boolean;
  classNames?: Partial<Record<TableSlot, string>>;
  styles?: Partial<Record<TableSlot, React.CSSProperties>>;
  onToggle: (key: string) => void;
  onAction: (key: string, row: T) => void;
}

// One body row. Memoized so selecting a row re-renders only that row; a new
// `columns` array (for example from a render that reads outside state)
// re-renders them all.
const TableRow = memo(function TableRow<T>({
  row,
  index,
  rowKey,
  label,
  selectionMode,
  selected,
  disabled,
  interactive,
  actionable,
  groupName,
  columns,
  cellStyles,
  cellPad,
  striped,
  classNames,
  styles,
  onToggle,
  onAction,
}: TableRowProps<T>) {
  return (
    <tr
      aria-selected={selectionMode !== "none" ? selected : undefined}
      aria-disabled={disabled || undefined}
      onClick={(e) => {
        // clicks on the row's own controls (links, buttons) do their own thing
        const t = e.target as HTMLElement;
        if (t.closest("a, button, input, select, textarea, [role=button]")) return;
        if (selectionMode !== "none") onToggle(rowKey);
        else onAction(rowKey, row);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target === e.currentTarget) onAction(rowKey, row);
      }}
      tabIndex={actionable ? 0 : undefined}
      className={merge(
        cx(
          "border-t border-default-100 transition-colors first:border-t-0",
          "focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2",
          striped && "even:bg-default-50",
          selected ? "bg-primary/10" : interactive && "cursor-pointer hover:bg-default-50",
          disabled && "opacity-50",
        ),
        classNames?.tr,
      )}
      style={styles?.tr}
    >
      {selectionMode !== "none" && (
        <td className={cx("w-10", cellPad)}>
          {selectionMode === "single" ? (
            <input
              type="radio"
              name={groupName}
              aria-label={`Select ${label}`}
              checked={selected}
              disabled={disabled}
              onChange={() => onToggle(rowKey)}
              onClick={(e) => {
                // a second click on the selected radio clears it
                if (selected) {
                  e.preventDefault();
                  onToggle(rowKey);
                }
              }}
              className="m-0 block size-4 cursor-pointer appearance-none rounded-full border-2 border-default-300 bg-transparent transition-[border-width,border-color] duration-150 hover:border-default-400 checked:border-[5px] checked:border-primary checked:hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed"
            />
          ) : (
            <Checkbox
              size="sm"
              aria-label={`Select ${label}`}
              checked={selected}
              disabled={disabled}
              onChange={() => onToggle(rowKey)}
            />
          )}
        </td>
      )}
      {columns.map((col, column) => (
        <td
          key={col.key}
          data-column-label={typeof col.title === "string" ? col.title : undefined}
          style={cellStyles[column]}
          className={merge(
            cx("text-foreground", cellPad, alignClass[col.align ?? "start"]),
            classNames?.td,
          )}
        >
          {col.render
            ? col.render(row, index)
            : (cellValue(row, col) as React.ReactNode)?.toString?.()}
        </td>
      ))}
    </tr>
  );
}) as <T>(props: TableRowProps<T>) => React.ReactElement;

/** Rows of data in columns, with sorting, row selection and loading and empty states. */
function Table<T extends object>({
  columns,
  data,
  rowKey,
  "aria-label": ariaLabel,
  caption,
  sortDescriptor,
  defaultSortDescriptor = null,
  onSortChange,
  manualSort = false,
  selectionMode = "none",
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
  disabledKeys = [],
  onRowAction,
  loading: isLoading = false,
  emptyContent = "No data",
  striped: isStriped = false,
  compact: isCompact = false,
  stickyHeader: isHeaderSticky = false,
  removeWrapper = false,
  className,
  classNames,
  styles,
}: TableProps<T>) {
  const [sort, setSort] = useControllable<SortDescriptor | null>(
    sortDescriptor,
    defaultSortDescriptor,
    onSortChange as (s: SortDescriptor | null) => void,
  );
  const [selected, setSelected] = useControllable(
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);
  const groupName = useId();

  // a scrolling table must be reachable by keyboard (it becomes a Tab stop)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const check = () =>
      setScrollable(el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);

  const keyOf = (row: T): string => {
    if (typeof rowKey === "function") return rowKey(row);
    const r = row as Record<string, unknown>;
    return String(rowKey ? r[rowKey as string] : (r.key ?? r.id));
  };
  const valueOf = (row: T, col: TableColumn<T>) =>
    (row as Record<string, unknown>)[(col.dataIndex as string) ?? col.key];

  const rows = useMemo(() => {
    if (!sort || manualSort) return data;
    const col = columns.find((c) => c.key === sort.column);
    if (!col || !(col.sortable || col.sorter)) return data;
    const cmp = col.sorter ?? ((a: T, b: T) => compare(valueOf(a, col), valueOf(b, col)));
    return [...data].sort(sort.direction === "descending" ? (a, b) => cmp(b, a) : cmp);
    // valueOf only reads its arguments
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, sort, manualSort, columns]);

  const selectable = selectionMode !== "none";
  const disabled = new Set(disabledKeys);
  const keys = rows.map(keyOf);
  const enabledKeys = selectionMode === "multiple" ? keys.filter((k) => !disabled.has(k)) : [];
  const selectedSet = new Set(selected);
  const allSelected = enabledKeys.length > 0 && enabledKeys.every((k) => selectedSet.has(k));
  const someSelected = !allSelected && enabledKeys.some((k) => selectedSet.has(k));

  const toggleRow = (key: string) => {
    if (disabled.has(key)) return;
    if (selectionMode === "single") setSelected(selectedSet.has(key) ? [] : [key]);
    else setSelected(selectedSet.has(key) ? selected.filter((k) => k !== key) : [...selected, key]);
  };
  // Rows are memoized: give them callbacks that never change identity.
  const latest = useLatest({ toggleRow, onRowAction });
  const onToggle = useCallback((key: string) => latest.current.toggleRow(key), [latest]);
  const onAction = useCallback(
    (key: string, row: T) => latest.current.onRowAction?.(key, row),
    [latest],
  );
  const toggleAll = () => {
    const enabledSet = new Set(enabledKeys);
    setSelected(
      allSelected
        ? selected.filter((k) => !enabledSet.has(k))
        : [...new Set([...selected, ...enabledKeys])],
    );
  };

  const toggleSort = (col: TableColumn<T>) =>
    setSort({
      column: col.key,
      direction:
        sort?.column === col.key && sort.direction === "ascending" ? "descending" : "ascending",
    });

  const pinnedColumn = columns.find((col) => col.pinned);
  const columnStyle = (col: TableColumn<T>): React.CSSProperties => ({
    width: col.width,
    minWidth: typeof col.width === "number" ? col.width : undefined,
    ...(col === pinnedColumn
      ? { position: "sticky", insetInlineStart: 0, zIndex: 1, background: "var(--color-content1)" }
      : {}),
  });
  // All cells in a column share geometry, including sticky positioning.
  const tdStyle = styles?.td;
  const cellStyles = useMemo(
    () => columns.map((col) => ({ ...columnStyle(col), ...tdStyle })),
    // columnStyle only reads columns
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [columns, tdStyle],
  );
  // a bare 0 or "" beside the rows is invalid HTML
  const hasCaption = !!caption || caption === 0;
  const cellPad = isCompact ? "px-3 py-1.5" : "px-4 py-3";
  const colCount = columns.length + (selectable ? 1 : 0);
  const rowLabel = (row: T, key: string) => {
    const first = columns[0] && valueOf(row, columns[0]);
    return typeof first === "string" || typeof first === "number" ? String(first) : key;
  };

  return (
    <div
      className={merge(
        cx(
          "sb relative w-full",
          !removeWrapper && "rounded-xl border border-default-200 bg-content1 shadow-sm",
        ),
        className,
        classNames?.wrapper,
      )}
      style={styles?.wrapper}
    >
      <div
        ref={scrollRef}
        role={scrollable ? "region" : undefined}
        aria-label={scrollable ? (ariaLabel ?? "Table") : undefined}
        tabIndex={scrollable ? 0 : undefined}
        className={cx(
          "w-full overflow-auto rounded-[inherit] focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2",
          isHeaderSticky && "max-h-[inherit]",
        )}
      >
        <table
          aria-label={hasCaption ? undefined : ariaLabel}
          aria-busy={isLoading || undefined}
          className={merge("sb-table w-full border-collapse text-small", classNames?.table)}
          style={styles?.table}
        >
          {hasCaption && (
            <caption className="px-4 pb-1 pt-3 text-start font-semibold text-foreground">
              {caption}
            </caption>
          )}
          <thead
            className={merge(
              cx(isHeaderSticky && "sticky top-0 z-[2]", "[&_th]:bg-default-100"),
              classNames?.thead,
            )}
            style={styles?.thead}
          >
            <tr>
              {selectable && (
                <th scope="col" className={cx("w-10 first:rounded-s-lg", cellPad)}>
                  {selectionMode === "multiple" ? (
                    <Checkbox
                      size="sm"
                      aria-label="Select all rows"
                      checked={allSelected}
                      indeterminate={someSelected}
                      disabled={enabledKeys.length === 0}
                      onChange={toggleAll}
                    />
                  ) : (
                    <span className="sr-only">Selected</span>
                  )}
                </th>
              )}
              {columns.map((col) => {
                const canSort = !!(col.sortable || col.sorter);
                const active = sort?.column === col.key ? sort.direction : undefined;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={canSort ? active : undefined}
                    style={{ ...columnStyle(col), ...styles?.th }}
                    className={merge(
                      cx(
                        "whitespace-nowrap text-tiny font-semibold uppercase tracking-wide text-default-600",
                        cellPad,
                        alignClass[col.align ?? "start"],
                      ),
                      classNames?.th,
                    )}
                  >
                    {canSort ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col)}
                        className={cx(
                          "sb sb-table-sort sb-press sb-press-sm -mx-1 inline-flex items-center gap-1 rounded px-1 uppercase tracking-wide hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus",
                          active && "text-foreground",
                          col.align === "end" && "flex-row-reverse",
                        )}
                      >
                        {col.title}
                        <SortIcon direction={active} />
                      </button>
                    ) : (
                      col.title
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody
            className={merge(
              cx("transition-opacity", isLoading && rows.length > 0 && "opacity-50"),
              classNames?.tbody,
            )}
            style={styles?.tbody}
          >
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={colCount}
                  className={merge("px-4 py-10 text-center", classNames?.empty)}
                  style={styles?.empty}
                >
                  {isLoading ? (
                    <span role="status" className="inline-flex items-center gap-2 text-default-500">
                      <svg
                        viewBox="0 0 16 16"
                        width="16"
                        height="16"
                        fill="none"
                        aria-hidden
                        className="animate-spin"
                      >
                        <circle
                          cx="8"
                          cy="8"
                          r="6"
                          stroke="currentColor"
                          strokeOpacity=".25"
                          strokeWidth="2"
                        />
                        <path
                          d="M14 8a6 6 0 0 0-6-6"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                      Loading…
                    </span>
                  ) : (
                    <span className="text-default-500">{emptyContent}</span>
                  )}
                </td>
              </tr>
            ) : (
              rows.map((row, i) => {
                const key = keys[i];
                const isDisabled = disabled.has(key);
                return (
                  <TableRow
                    key={key}
                    row={row}
                    index={i}
                    rowKey={key}
                    label={rowLabel(row, key)}
                    selectionMode={selectionMode}
                    selected={selectedSet.has(key)}
                    disabled={isDisabled}
                    interactive={(selectable && !isDisabled) || !!onRowAction}
                    actionable={!!onRowAction}
                    groupName={groupName}
                    columns={columns}
                    cellStyles={cellStyles}
                    cellPad={cellPad}
                    striped={isStriped}
                    classNames={classNames}
                    styles={styles}
                    onToggle={onToggle}
                    onAction={onAction}
                  />
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Table;
