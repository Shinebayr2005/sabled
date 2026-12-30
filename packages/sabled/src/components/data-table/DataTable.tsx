import "./styles.css";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useControllable } from "../../hooks/useControllable";
import Table, { type TableProps, type SortDescriptor } from "../table/Table";
import Pagination, { type PaginationProps } from "../pagination/Pagination";
import Input from "../input/Input";
import Button from "../button/Button";
import { Icon } from "../../utils/icons";
import { t, useWords } from "../../utils/locale";

export type DataFilters = Record<string, string | number | boolean>;
export interface DataQuery {
  filters?: DataFilters;
  page: number;
  pageSize: number;
  search: string;
  sort: SortDescriptor | null;
}
export interface DataPage<T> {
  rows: T[];
  total: number;
}
export interface ColumnLayout {
  hidden?: readonly string[];
  widths?: Record<string, number>;
  pinned?: string;
}
export interface DataTableProps<T extends object> extends Omit<
  TableProps<T>,
  "data" | "loading" | "manualSort" | "sortDescriptor" | "onSortChange"
> {
  /** Fetch one page. Keep this function stable and forward the signal to fetch. */
  loadPage: (query: DataQuery, signal: AbortSignal) => Promise<DataPage<T>>;
  /** Rows per request. */
  pageSize?: number;
  filters?: DataFilters;
  columnLayout?: ColumnLayout;
  defaultColumnLayout?: ColumnLayout;
  onColumnLayoutChange?: (layout: ColumnLayout) => void;
  renderColumnControls?: (
    layout: ColumnLayout,
    update: (layout: ColumnLayout) => void,
  ) => React.ReactNode;
  renderPageActions?: (rows: readonly T[], visibleKeys: string[]) => React.ReactNode;
  renderBulkActions?: (keys: string[], clear: () => void) => React.ReactNode;
  /** Delay before applying a typed filter, in milliseconds. */
  debounceMs?: number;
  searchLabel?: string;
  errorLabel?: string;
  retryLabel?: string;
  paginationProps?: Omit<PaginationProps, "page" | "defaultPage" | "total" | "onChange">;
}

// Keep the draft local so typing does not render every visible cell.
function PageSearch({
  label,
  filter,
  debounceMs,
  apply,
}: {
  label: string;
  filter: string;
  debounceMs: number;
  apply: (value: string) => void;
}) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (text === filter) return;
    const timer = setTimeout(() => apply(text), debounceMs);
    return () => clearTimeout(timer);
  }, [text, filter, debounceMs, apply]);
  return (
    <Input
      aria-label={label}
      placeholder={label}
      value={text}
      onValueChange={setText}
      clearable
      startContent={<Icon name="search" />}
    />
  );
}

export default function DataTable<T extends object>({
  loadPage,
  pageSize = 10,
  filters,
  debounceMs = 250,
  searchLabel = t("Search"),
  errorLabel = t("Could not load data"),
  retryLabel = t("Retry"),
  paginationProps,
  defaultSortDescriptor = null,
  columnLayout,
  defaultColumnLayout = {},
  onColumnLayoutChange,
  renderColumnControls,
  renderPageActions,
  renderBulkActions,
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
  columns,
  ...table
}: DataTableProps<T>) {
  useWords();
  const [layout, update] = useControllable(columnLayout, defaultColumnLayout, onColumnLayoutChange);
  const [selected, select] = useControllable(selectedKeys, defaultSelectedKeys, onSelectionChange);
  // A stable array lets Table skip rows whose data did not change.
  const shown = useMemo(() => {
    const visible = columns.filter((col) => !layout.hidden?.includes(col.key));
    return (visible.length ? visible : columns.slice(0, 1))
      .map((col) => {
        const width = layout.widths?.[col.key];
        return {
          ...col,
          width: width !== undefined && Number.isFinite(width) ? Math.max(48, width) : col.width,
          pinned: layout.pinned !== undefined ? col.key === layout.pinned : col.pinned,
        };
      })
      .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  }, [columns, layout]);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState(defaultSortDescriptor);
  const [attempt, retry] = useState(0);
  const size = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 10;
  // Compare primitive filters by value even if the parent creates a fresh object.
  const filterKey = JSON.stringify(filters, Object.keys(filters ?? {}).sort());
  const [previousFilters, setPreviousFilters] = useState(filterKey);
  if (previousFilters !== filterKey) {
    setPreviousFilters(filterKey);
    setPage(1);
  }
  // A different page size changes row offsets.
  const [previousSize, setPreviousSize] = useState(size);
  if (previousSize !== size) {
    setPreviousSize(size);
    setPage(1);
  }
  const request = useMemo(
    () => ({
      loadPage,
      attempt,
      query: {
        page,
        pageSize: size,
        search: filter,
        sort,
        ...(filterKey ? { filters: JSON.parse(filterKey) as DataFilters } : {}),
      },
    }),
    [loadPage, attempt, page, size, filter, sort, filterKey],
  );
  const [result, setResult] = useState<{ request: typeof request; data: DataPage<T> | null }>();
  const applySearch = useCallback(
    (value: string) => {
      setPage(1);
      setFilter(value);
    },
    [setPage, setFilter],
  );
  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      try {
        const data = await request.loadPage(request.query, controller.signal);
        if (controller.signal.aborted) return;
        const last = Math.max(1, Math.ceil(data.total / request.query.pageSize));
        if (request.query.page > last) setPage(last);
        else setResult({ request, data });
      } catch {
        if (!controller.signal.aborted) setResult({ request, data: null });
      }
    };
    void run();
    return () => controller.abort();
  }, [request]);
  const current = result?.request === request ? result.data : undefined;
  // until the answer is there, the last one stays (dimmed) instead of an empty table
  const rows = (current ?? result?.data)?.rows;
  const pages = Math.ceil((result?.data?.total ?? 0) / size);
  return (
    <div className="sb-data-table">
      <PageSearch label={searchLabel} filter={filter} debounceMs={debounceMs} apply={applySearch} />
      {renderColumnControls?.(layout, update)}
      {current !== null &&
        rows &&
        renderPageActions?.(
          rows,
          shown.map((column) => column.key),
        )}
      {selected.length > 0 && renderBulkActions?.(selected, () => select([]))}
      <Table
        {...table}
        columns={shown}
        selectedKeys={selected}
        onSelectionChange={select}
        data={(current === null ? undefined : rows) ?? []}
        loading={current === undefined}
        manualSort
        sortDescriptor={sort}
        onSortChange={(next) => {
          setPage(1);
          setSort(next);
        }}
        emptyContent={
          current === null ? (
            <span role="alert">
              {errorLabel}{" "}
              <Button variant="flat" size="sm" onClick={() => retry((n) => n + 1)}>
                {retryLabel}
              </Button>
            </span>
          ) : (
            table.emptyContent
          )
        }
      />
      {pages > 1 && (
        <Pagination {...paginationProps} total={pages} page={page} onChange={setPage} />
      )}
    </div>
  );
}
