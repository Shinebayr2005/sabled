import "../../styles/base.css";
import "./styles.css";
import React, {
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Checkbox from "../checkbox/Checkbox";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { useLatest } from "../../hooks/useLatest";
import { usePresence } from "../../hooks/usePresence";
import { inert } from "../../utils/inert";
import { useVirtualRows } from "./useVirtualRows";
import { announce } from "../../utils/announce";
import { t, useWords } from "../../utils/locale";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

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
  /** The order this column's sort button goes through (defaults to the table's `sortDirections`). */
  sortDirections?: SortDirection[];
  align?: "start" | "center" | "end";
  /** CSS width, e.g. 120 or "30%". */
  width?: number | string;
  pinned?: boolean;
}

/** Inner parts of Table that `classNames` can style. */
export type TableSlot =
  | "wrapper"
  | "table"
  | "thead"
  | "th"
  | "tbody"
  | "tr"
  | "td"
  | "empty"
  | "expanded"
  | "tfoot"
  | "footer";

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
  /**
   * The order a sort button goes through: `["descending", "ascending"]` starts
   * with the largest, a single direction never turns around.
   */
  sortDirections?: SortDirection[];
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  /** Rows that can't be selected. */
  disabledKeys?: string[];
  /**
   * Called when Enter is pressed on a row, or it is clicked: in a table whose rows
   * can be selected, a click selects unless `selectOnRowClick` is false.
   */
  onRowAction?: (key: string, row: T) => void;
  /** Whether a click anywhere on a row selects it. `false` leaves that to the checkbox. */
  selectOnRowClick?: boolean;
  /** Details shown under a row. Each row gets a button that opens and closes them. */
  expandedRowRender?: (row: T, index: number) => React.ReactNode;
  /** Which rows have details (all of them by default). */
  rowExpandable?: (row: T) => boolean;
  /** Keys of the rows whose details are open. */
  expandedKeys?: string[];
  defaultExpandedKeys?: string[];
  onExpandedChange?: (keys: string[]) => void;
  /**
   * Totals under the columns: gets the rows shown and returns a cell for each
   * column key, or an array of those for several lines. With `stickyHeader`
   * they stay visible too.
   */
  summary?: (
    rows: readonly T[],
  ) => Record<string, React.ReactNode> | Record<string, React.ReactNode>[];
  /** Content below the table, inside its card. */
  footer?: React.ReactNode;
  /** Set to `false` to hide the column titles. Screen readers still read them. */
  showHeader?: boolean;
  /** Extra classes for every row, or for each by its data. */
  rowClassName?: string | ((row: T, index: number) => string | undefined);
  /** Attributes for the header row, such as `onContextMenu`. */
  onHeaderRow?: (columns: TableColumn<T>[]) => React.HTMLAttributes<HTMLTableRowElement>;
  loading?: boolean;
  /** Shown when there are no rows. */
  emptyContent?: React.ReactNode;
  striped?: boolean;
  compact?: boolean;
  /** Keep the header visible while the rows scroll (give the table a max height). */
  stickyHeader?: boolean;
  /**
   * Draw only the rows in view, for thousands of rows in one table. The rows
   * scroll under the header in a box up to 480px high: set your own with a max
   * height on the table. Columns share the width evenly unless they have a `width`.
   */
  virtual?: boolean;
  /** Drop the card around the table. */
  removeWrapper?: boolean;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<TableSlot, string>>;
  styles?: Partial<Record<TableSlot, React.CSSProperties>>;
}

const NONE: string[] = [];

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

const Chevron = ({ open }: { open: boolean }) => (
  <svg
    viewBox="0 0 16 16"
    width="14"
    height="14"
    fill="none"
    aria-hidden
    className={cx(
      "transition-transform duration-200 motion-reduce:transition-none",
      open ? "rotate-90" : "rtl:rotate-180",
    )}
  >
    <path
      d="M6 3.5L10.5 8L6 12.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Keeps what spans the whole table (details, "No data") within the part of it
 * that shows, also when the columns scroll sideways: `ref` is a sticky box.
 */
const useFitToView = (ref: React.RefObject<HTMLElement | null>, mounted = true) =>
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    const view = el?.closest<HTMLElement>("[data-table-view]");
    if (!el || !view || typeof ResizeObserver === "undefined") return;
    const cell = getComputedStyle(el.parentElement!);
    const start = parseFloat(cell.paddingInlineStart) || 0;
    const end = parseFloat(cell.paddingInlineEnd) || 0;
    el.style.insetInlineStart = `${start}px`;
    const ro = new ResizeObserver(([entry]) => {
      el.style.maxWidth = `${entry.contentRect.width - start - end}px`;
    });
    ro.observe(view);
    return () => ro.disconnect();
  }, [ref, mounted]);

function InView({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useFitToView(box);
  return (
    <div ref={box} className="sticky">
      {children}
    </div>
  );
}

/** Matches the transition of `.sb-table-details`. */
const DETAILS_MS = 200;

// The line under a row that holds its details. It stays mounted while closed so
// the details can leave with motion and turn around halfway.
function DetailsRow({
  id,
  open,
  colSpan,
  cellPad,
  className,
  style,
  render,
}: {
  id: string;
  open: boolean;
  colSpan: number;
  cellPad: string;
  className?: string;
  style?: React.CSSProperties;
  render: () => React.ReactNode;
}) {
  const { mounted, state } = usePresence(open, DETAILS_MS);
  // Details that are open from the start (also after paging or sorting) don't
  // grow into place; those a person opens do.
  const [animated, setAnimated] = useState(!open);
  if (!open && !animated) setAnimated(true);
  const panel = useRef<HTMLDivElement>(null);
  // Lay the new line out closed first, so it has something to grow from.
  // (@starting-style would do, but Firefox shows one frame at full height.)
  useIsomorphicLayoutEffect(() => {
    const el = panel.current;
    if (!mounted || !animated || !el) return;
    el.dataset.state = "closed";
    void el.offsetHeight;
    el.dataset.state = "open";
    // only when the line appears
  }, [mounted]);
  // after it: reading styles first would show one frame at full height
  useFitToView(panel, mounted);
  if (!mounted) return null;
  return (
    <tr id={id} inert={inert(state === "closed")}>
      <td colSpan={colSpan} className="p-0">
        <div ref={panel} className="sb-table-details sticky" data-state={state}>
          <div className="min-h-0 overflow-hidden">
            <div
              className={merge(
                cx("overflow-x-auto bg-default-50 text-foreground", cellPad),
                className,
              )}
              style={style}
            >
              {render()}
            </div>
          </div>
        </div>
      </td>
    </tr>
  );
}

/** The room that rows out of view take up. */
const Spacer = ({ height }: { height: number }) => (
  <tr aria-hidden data-spacer="">
    <td className="p-0" style={{ height }} />
  </tr>
);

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
  clickSelects: boolean;
  groupName: string;
  columns: TableColumn<T>[];
  cellStyles: React.CSSProperties[];
  /** Index of the pinned column, or -1. */
  pinned: number;
  cellPad: string;
  striped: boolean;
  className?: string;
  classNames?: Partial<Record<TableSlot, string>>;
  styles?: Partial<Record<TableSlot, React.CSSProperties>>;
  /** Id of the details, for rows that have them. */
  detailsId?: string;
  expanded: boolean;
  /** Whether the table has a column of expand buttons. */
  expandColumn: boolean;
  /** Place among all rows (the header is 1), when only some are drawn. */
  position?: number;
  onToggle: (key: string) => void;
  onExpand: (key: string) => void;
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
  clickSelects,
  groupName,
  columns,
  cellStyles,
  pinned,
  cellPad,
  striped,
  className,
  classNames,
  styles,
  detailsId,
  expanded,
  expandColumn,
  position,
  onToggle,
  onExpand,
  onAction,
}: TableRowProps<T>) {
  useWords();
  return (
    <tr
      aria-rowindex={position}
      aria-selected={selectionMode !== "none" ? selected : undefined}
      aria-disabled={disabled || undefined}
      onClick={(e) => {
        // clicks on the row's own controls (links, buttons) do their own thing
        const t = e.target as HTMLElement;
        if (t.closest("a, button, input, select, textarea, [role=button]")) return;
        if (clickSelects) onToggle(rowKey);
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
          striped && index % 2 === 1 && "bg-default-50",
          selected ? "bg-primary/10" : interactive && "cursor-pointer hover:bg-default-50",
          disabled && "opacity-50",
        ),
        classNames?.tr,
        className,
      )}
      style={styles?.tr}
    >
      {selectionMode !== "none" && (
        <td className={cx(position ? "w-12" : "w-10", cellPad)}>
          {selectionMode === "single" ? (
            <input
              type="radio"
              name={groupName}
              aria-label={t("Select {1}", label)}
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
              aria-label={t("Select {1}", label)}
              checked={selected}
              disabled={disabled}
              onChange={() => onToggle(rowKey)}
            />
          )}
        </td>
      )}
      {expandColumn && (
        <td className={cx(position ? "w-14" : "w-10", cellPad)}>
          {detailsId && (
            <button
              type="button"
              aria-label={t("Details of {1}", label)}
              aria-expanded={expanded}
              aria-controls={expanded ? detailsId : undefined}
              onClick={() => onExpand(rowKey)}
              className="sb sb-table-expand sb-press sb-press-sm -my-1 grid size-6 cursor-pointer place-items-center rounded text-default-500 hover:bg-default-200 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus"
            >
              <Chevron open={expanded} />
            </button>
          )}
        </td>
      )}
      {columns.map((col, column) => (
        <td
          key={col.key}
          data-column-label={typeof col.title === "string" ? col.title : undefined}
          style={cellStyles[column]}
          className={merge(
            cx(
              "text-foreground",
              cellPad,
              alignClass[col.align ?? "start"],
              column === pinned && "sb-table-pinned",
            ),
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

/** Rows of data in columns, with sorting, row selection, expandable rows, totals and loading and empty states. */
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
  sortDirections,
  selectionMode = "none",
  selectedKeys,
  defaultSelectedKeys = NONE,
  onSelectionChange,
  disabledKeys = NONE,
  onRowAction,
  selectOnRowClick = true,
  expandedRowRender,
  rowExpandable,
  expandedKeys,
  defaultExpandedKeys = NONE,
  onExpandedChange,
  summary,
  footer,
  showHeader = true,
  rowClassName,
  onHeaderRow,
  loading: isLoading = false,
  emptyContent = t("No data"),
  striped: isStriped = false,
  compact: isCompact = false,
  stickyHeader = false,
  virtual = false,
  removeWrapper = false,
  className,
  classNames,
  styles,
}: TableProps<T>) {
  useWords();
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
  const [expanded, setExpanded] = useControllable(
    expandedKeys,
    defaultExpandedKeys,
    onExpandedChange,
  );
  const isHeaderSticky = stickyHeader || virtual;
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
  const clickSelects = selectable && selectOnRowClick;
  // A virtual table renders as it scrolls, so it keeps these between renders. Others
  // work them out anew each time, also for data that was changed in place.
  const fresh = virtual ? null : {};
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const disabled = useMemo(() => new Set(disabledKeys), [disabledKeys, fresh]);
  // keyOf only reads rowKey
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const keys = useMemo(() => rows.map(keyOf), [rows, rowKey, fresh]);
  const enabledKeys = useMemo(
    () => (selectionMode === "multiple" ? keys.filter((k) => !disabled.has(k)) : NONE),
    [keys, disabled, selectionMode],
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const selectedSet = useMemo(() => new Set(selected), [selected, fresh]);
  const [allSelected, someSelected] = useMemo(() => {
    const all = enabledKeys.length > 0 && enabledKeys.every((k) => selectedSet.has(k));
    return [all, !all && enabledKeys.some((k) => selectedSet.has(k))];
  }, [enabledKeys, selectedSet]);
  const drawn = useVirtualRows(virtual, keys, scrollRef, isCompact);
  const scrolls = scrollable || drawn.above + drawn.below > 0;

  const toggleRow = (key: string) => {
    if (disabled.has(key)) return;
    if (selectionMode === "single") setSelected(selectedSet.has(key) ? [] : [key]);
    else setSelected(selectedSet.has(key) ? selected.filter((k) => k !== key) : [...selected, key]);
  };
  const expandedSet = new Set(expanded);
  const toggleExpanded = (key: string) =>
    setExpanded(expandedSet.has(key) ? expanded.filter((k) => k !== key) : [...expanded, key]);
  // Rows are memoized: give them callbacks that never change identity.
  const latest = useLatest({ toggleRow, toggleExpanded, onRowAction });
  const onToggle = useCallback((key: string) => latest.current.toggleRow(key), [latest]);
  const onExpand = useCallback((key: string) => latest.current.toggleExpanded(key), [latest]);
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

  const toggleSort = (col: TableColumn<T>, name: string | null) => {
    const own = col.sortDirections ?? sortDirections;
    const order: SortDirection[] = own?.length ? own : ["ascending", "descending"];
    const active = sort?.column === col.key ? sort.direction : undefined;
    // -1 for a column that isn't sorted yet, so it starts with the first one
    const direction = order[(active ? order.indexOf(active) + 1 : 0) % order.length];
    if (direction === active) return;
    setSort({ column: col.key, direction });
    // VoiceOver says nothing when aria-sort changes
    announce(
      direction === "ascending"
        ? t("Sorted by {1}, ascending", name ?? "")
        : t("Sorted by {1}, descending", name ?? ""),
    );
  };

  const pinnedColumn = columns.find((col) => col.pinned);
  const columnStyle = (col: TableColumn<T>, background?: string): React.CSSProperties => ({
    width: col.width,
    minWidth: typeof col.width === "number" ? col.width : undefined,
    ...(col === pinnedColumn
      ? { position: "sticky", insetInlineStart: 0, zIndex: 1, background }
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
  const expandColumn = !!expandedRowRender;
  const colCount = columns.length + (selectable ? 1 : 0) + (expandColumn ? 1 : 0);
  const totals = useMemo(
    () => (summary && rows.length > 0 ? [summary(rows)].flat() : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [summary, rows, fresh],
  );
  // Fixed columns: they would jump as rows with longer text come into view.
  const tableStyle = virtual
    ? {
        minWidth: columns.reduce(
          (sum, col) => sum + (typeof col.width === "number" ? col.width : 120),
          (selectable ? 48 : 0) + (expandColumn ? 56 : 0),
        ),
        ...styles?.table,
      }
    : styles?.table;
  const hasFooter = footer != null && typeof footer !== "boolean" && footer !== "";
  const rowLabel = (row: T, key: string) => {
    const first = columns[0] && valueOf(row, columns[0]);
    return typeof first === "string" || typeof first === "number" ? String(first) : key;
  };

  return (
    <div
      className={merge(
        cx(
          "sb relative w-full min-w-0",
          !removeWrapper && "rounded-xl border border-default-200 bg-content1 shadow-sm",
          // the rows scroll in what the footer leaves of the max height
          (virtual || (stickyHeader && hasFooter)) && "flex flex-col",
          virtual && "max-h-[480px]",
        ),
        className,
        classNames?.wrapper,
      )}
      style={styles?.wrapper}
    >
      <div
        ref={scrollRef}
        data-table-view=""
        role={scrolls ? "region" : undefined}
        aria-label={scrolls ? (ariaLabel ?? t("Table")) : undefined}
        tabIndex={scrolls ? 0 : undefined}
        className={cx(
          "w-full overflow-auto rounded-[inherit] focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2",
          isHeaderSticky && (virtual || hasFooter ? "min-h-0" : "max-h-[inherit]"),
          virtual && "[overflow-anchor:none]",
        )}
        onScroll={drawn.onScroll}
      >
        <table
          aria-label={hasCaption ? undefined : ariaLabel}
          aria-busy={isLoading || undefined}
          aria-rowcount={virtual ? rows.length + 1 + totals.length : undefined}
          className={merge(
            cx("sb-table w-full border-collapse text-small", virtual && "table-fixed"),
            classNames?.table,
          )}
          style={tableStyle}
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
            {showHeader ? (
              <tr aria-rowindex={virtual ? 1 : undefined} {...onHeaderRow?.(columns)}>
                {selectable && (
                  <th
                    scope="col"
                    className={cx(virtual ? "w-12" : "w-10", "first:rounded-s-lg", cellPad)}
                  >
                    {selectionMode === "multiple" ? (
                      <Checkbox
                        size="sm"
                        aria-label={t("Select all rows")}
                        checked={allSelected}
                        indeterminate={someSelected}
                        disabled={enabledKeys.length === 0}
                        onChange={toggleAll}
                      />
                    ) : (
                      <span className="sr-only">{t("Selected")}</span>
                    )}
                  </th>
                )}
                {expandColumn && (
                  <th scope="col" className={cx(virtual ? "w-14" : "w-10", cellPad)}>
                    <span className="sr-only">{t("Details")}</span>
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
                      style={{ ...columnStyle(col, "var(--color-default-100)"), ...styles?.th }}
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
                          onClick={(e) => toggleSort(col, e.currentTarget.textContent)}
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
            ) : (
              // no height, but the cells keep their widths and their names
              <tr aria-rowindex={virtual ? 1 : undefined} {...onHeaderRow?.(columns)}>
                {selectable && (
                  <th scope="col" className={cx(virtual ? "w-12" : "w-10", "p-0")}>
                    <span className="sr-only">{t("Selected")}</span>
                  </th>
                )}
                {expandColumn && (
                  <th scope="col" className={cx(virtual ? "w-14" : "w-10", "p-0")}>
                    <span className="sr-only">{t("Details")}</span>
                  </th>
                )}
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={sort?.column === col.key ? sort.direction : undefined}
                    style={{ width: col.width }}
                    className="p-0"
                  >
                    <span className="sr-only">{col.title}</span>
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody
            className={merge(
              cx("transition-opacity", isLoading && rows.length > 0 && "opacity-50"),
              classNames?.tbody,
            )}
            style={styles?.tbody}
          >
            {drawn.above > 0 && <Spacer height={drawn.above} />}
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={colCount}
                  className={merge("px-4 py-10 text-center", classNames?.empty)}
                  style={styles?.empty}
                >
                  <InView>
                    {isLoading ? (
                      <span
                        role="status"
                        className="inline-flex items-center gap-2 text-default-500"
                      >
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
                        {t("Loading…")}
                      </span>
                    ) : (
                      <span className="text-default-500">{emptyContent}</span>
                    )}
                  </InView>
                </td>
              </tr>
            ) : (
              rows.slice(drawn.from, drawn.to).map((row, at) => {
                const i = drawn.from + at;
                const key = keys[i];
                const isDisabled = disabled.has(key);
                const hasDetails = expandColumn && (rowExpandable?.(row) ?? true);
                const isExpanded = hasDetails && expandedSet.has(key);
                const detailsId = hasDetails ? `${groupName}-${i}` : undefined;
                const line = (
                  <TableRow
                    key={key}
                    row={row}
                    index={i}
                    rowKey={key}
                    label={rowLabel(row, key)}
                    selectionMode={selectionMode}
                    selected={selectedSet.has(key)}
                    disabled={isDisabled}
                    interactive={(clickSelects && !isDisabled) || !!onRowAction}
                    actionable={!!onRowAction}
                    clickSelects={clickSelects}
                    groupName={groupName}
                    columns={columns}
                    cellStyles={cellStyles}
                    pinned={pinnedColumn ? columns.indexOf(pinnedColumn) : -1}
                    cellPad={cellPad}
                    striped={isStriped}
                    className={
                      typeof rowClassName === "function" ? rowClassName(row, i) : rowClassName
                    }
                    classNames={classNames}
                    styles={styles}
                    detailsId={detailsId}
                    expanded={isExpanded}
                    expandColumn={expandColumn}
                    position={virtual ? i + 2 : undefined}
                    onToggle={onToggle}
                    onExpand={onExpand}
                    onAction={onAction}
                  />
                );
                if (!detailsId) return line;
                return (
                  <React.Fragment key={key}>
                    {line}
                    <DetailsRow
                      id={detailsId}
                      open={isExpanded}
                      colSpan={colCount}
                      cellPad={cellPad}
                      className={classNames?.expanded}
                      style={styles?.expanded}
                      render={() => expandedRowRender!(row, i)}
                    />
                  </React.Fragment>
                );
              })
            )}
            {drawn.below > 0 && <Spacer height={drawn.below} />}
          </tbody>
          {totals.length > 0 && (
            <tfoot
              className={merge(
                cx(
                  isHeaderSticky && "sticky bottom-0 z-[2]",
                  "font-semibold text-foreground [&_td]:bg-default-100 [&_th]:bg-default-100",
                ),
                classNames?.tfoot,
              )}
              style={styles?.tfoot}
            >
              {totals.map((cells, line) => {
                // the first cell with something in it names the line
                const heading = columns.find((col) => cells[col.key] != null)?.key;
                return (
                  <tr key={line} aria-rowindex={virtual ? rows.length + 2 + line : undefined}>
                    {selectable && <td className="w-10" />}
                    {expandColumn && <td className="w-10" />}
                    {columns.map((col) => {
                      const Cell = col.key === heading ? "th" : "td";
                      return (
                        <Cell
                          key={col.key}
                          scope={Cell === "th" ? "row" : undefined}
                          style={{ ...columnStyle(col, "var(--color-default-100)"), ...tdStyle }}
                          className={cx(cellPad, alignClass[col.align ?? "start"])}
                        >
                          {cells[col.key]}
                        </Cell>
                      );
                    })}
                  </tr>
                );
              })}
            </tfoot>
          )}
        </table>
      </div>
      {hasFooter && (
        <div
          className={merge(
            cx("border-t border-default-200 text-small text-default-600", cellPad),
            classNames?.footer,
          )}
          style={styles?.footer}
        >
          {footer}
        </div>
      )}
    </div>
  );
}

export default Table;
