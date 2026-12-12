import { useState } from "react";
import {
  Button,
  Checkbox,
  NumberInput,
  DataTable,
  StatCard,
  type DataQuery,
  type DataPage,
} from "sabled";

type Invoice = { id: string; customer: string; amount: number };
const sample = ["Orkhon", "Steppe", "Selenge", "Khentii", "Tuul", "Khangai", "Gobi", "Altai"].map(
  (customer, i) => ({ id: String(101 + i), customer, amount: 120 + i * 15 }),
);

async function demo(query: DataQuery, signal: AbortSignal) {
  signal.throwIfAborted();
  const { search, sort, page, pageSize } = query;
  const rows = sample.filter((row) =>
    row.customer.toLowerCase().includes(search.trim().toLowerCase()),
  );
  if (sort)
    rows.sort(
      (a, b) =>
        (sort.direction === "ascending" ? 1 : -1) *
        (sort.column === "amount" ? a.amount - b.amount : a.customer.localeCompare(b.customer)),
    );
  return { rows: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length };
}

export default function Dashboard({
  loadPage = demo,
  mn = false,
}: {
  loadPage?: (query: DataQuery, signal: AbortSignal) => Promise<DataPage<Invoice>>;
  mn?: boolean;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <div style={{ width: "100%", display: "grid", gap: 16, gridTemplateColumns: "minmax(0,1fr)" }}>
      <StatCard label={mn ? "Сонгосон нэхэмжлэх" : "Selected invoices"} value={selected.length} />
      <DataTable
        aria-label={mn ? "Нэхэмжлэх" : "Invoices"}
        columns={[
          { key: "customer", title: mn ? "Харилцагч" : "Customer", sortable: true },
          {
            key: "amount",
            title: mn ? "Дүн" : "Amount",
            sortable: true,
            align: "end",
            render: (row) => "$" + row.amount,
          },
        ]}
        loadPage={loadPage}
        pageSize={3}
        defaultColumnLayout={{ widths: { customer: 170, amount: 110 } }}
        renderColumnControls={(layout, update) => (
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
            <Checkbox
              size="sm"
              checked={!layout.hidden?.includes("amount")}
              onValueChange={(on) => update({ ...layout, hidden: on ? [] : ["amount"] })}
            >
              {mn ? "Дүн харуулах" : "Show amount"}
            </Checkbox>
            <Checkbox
              size="sm"
              checked={layout.pinned === "customer"}
              onValueChange={(on) => update({ ...layout, pinned: on ? "customer" : undefined })}
            >
              {mn ? "Харилцагчийг тогтоох" : "Pin customer"}
            </Checkbox>
            <div style={{ width: 150 }}>
              <NumberInput
                label={mn ? "Баганын өргөн" : "Customer width"}
                size="sm"
                min={100}
                max={240}
                step={10}
                value={layout.widths?.customer ?? 170}
                onValueChange={(width) => {
                  if (width) update({ ...layout, widths: { ...layout.widths, customer: width } });
                }}
              />
            </div>
          </div>
        )}
        renderBulkActions={(keys, clear) => (
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <a
              download="invoices.json"
              href={
                "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(keys))
              }
            >
              {mn ? "Сонгосон дугаар татах" : "Export IDs"} ({keys.length})
            </a>
            <Button size="sm" variant="ghost" onClick={clear}>
              {mn ? "Сонголт арилгах" : "Clear selection"}
            </Button>
          </div>
        )}
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        searchLabel={mn ? "Харилцагч хайх" : "Search customers"}
        retryLabel={mn ? "Дахин оролдох" : "Retry"}
        errorLabel={mn ? "Алдаа гарлаа" : "Could not load invoices"}
        emptyContent={mn ? "Илэрц алга" : "No invoices"}
        paginationProps={{
          size: "sm",
          showControls: true,
          "aria-label": mn ? "Нэхэмжлэхийн хуудас" : "Invoice pages",
        }}
        compact
      />
    </div>
  );
}
