import { useState, useCallback } from "react";
import {
  Button,
  Chip,
  Input,
  DataTable,
  FilterBar,
  SavedViews,
  DrawerForm,
  Editable,
  exportCSV,
  type DataQuery,
  type TableView,
  confirm,
  message,
  type TableColumn,
} from "sabled";

type Order = { id: string; customer: string; approved: boolean };

const sample: Order[] = [
  { id: "SB-104", customer: "Orkhon Studio", approved: false },
  { id: "SB-105", customer: "Nomad Labs", approved: true },
  { id: "SB-106", customer: "Steppe Design", approved: false },
];

export default function OrderQueue({
  orders = sample,
  color = "primary",
  onApprove,
  mn = false,
}: {
  orders?: Order[];
  color?: "primary" | "secondary" | "success";
  onApprove?: (id: string) => Promise<void>;
  mn?: boolean;
}) {
  const [approved, setApproved] = useState<string[]>([]);
  const [local, setLocal] = useState(orders);
  const data = orders === sample ? local : orders;
  const [view, setView] = useState<TableView>({ filters: {} });
  const [views, setViews] = useState<Record<string, TableView>>({});
  const [editing, setEditing] = useState<Order | null>(null);
  const [serial, setSerial] = useState(107);
  const [selection, setSelection] = useState<string[]>([]);
  const load = useCallback(
    async ({ page, pageSize, filters, search, sort }: DataQuery) => {
      const rows = data.filter(
        (row) =>
          (!filters?.status ||
            (row.approved || approved.includes(row.id) ? "approved" : "pending") ===
              filters.status) &&
          (row.id + " " + row.customer).toLowerCase().includes(search.trim().toLowerCase()),
      );
      if (sort)
        rows.sort((a, b) => a.id.localeCompare(b.id) * (sort.direction === "ascending" ? 1 : -1));
      return { rows: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length };
    },
    [data, approved],
  );

  const [busy, setBusy] = useState<string>();
  const approve = async (order: Order) => {
    const ok = await confirm({
      title: mn ? "Захиалгыг батлах уу?" : "Approve order?",
      content: order.id + " · " + order.customer,
      confirmText: mn ? "Батлах" : "Approve",
      cancelText: mn ? "Болих" : "Cancel",
    });
    if (!ok) return;
    setBusy(order.id);
    try {
      await onApprove?.(order.id);
      setApproved((ids) => [...ids, order.id]);
      message.success(order.id + (mn ? " батлагдлаа" : " approved"));
    } catch {
      message.error(mn ? "Баталж чадсангүй. Дахин оролдоно уу." : "Approval failed. Try again.");
    } finally {
      setBusy(undefined);
    }
  };
  const columns: TableColumn<Order>[] = [
    {
      key: "id",
      title: mn ? "Захиалга" : "Order",
      sortable: true,
      render: (row) => (
        <>
          {row.id}
          <br />
          {orders === sample ? (
            <Editable
              aria-label={mn ? "Харилцагч" : "Customer"}
              size="sm"
              value={row.customer}
              onSave={async (name) => {
                if (!name.trim()) throw new Error("Name required");
                setLocal((rows) =>
                  rows.map((r) => (r.id === row.id ? { ...r, customer: name.trim() } : r)),
                );
              }}
            />
          ) : (
            row.customer
          )}
        </>
      ),
    },
    {
      key: "status",
      title: mn ? "Төлөв" : "Status",
      render: (row) =>
        row.approved || approved.includes(row.id) ? (
          <Chip color="success" size="sm" variant="flat">
            {mn ? "Батлагдсан" : "Approved"}
          </Chip>
        ) : (
          <Button
            size="sm"
            color={color}
            loading={busy === row.id}
            disabled={busy !== undefined}
            aria-label={(mn ? "Батлах " : "Approve ") + row.id}
            onClick={() => approve(row)}
          >
            {mn ? "Батлах" : "Approve"}
          </Button>
        ),
    },
  ];

  if (orders === sample)
    columns.push({
      key: "actions",
      title: mn ? "Үйлдэл" : "Actions",
      render: (row) => (
        <div style={{ display: "flex", gap: 4 }}>
          <Button size="sm" onClick={() => setEditing(row)}>
            {mn ? "Засах" : "Edit"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            color="danger"
            onClick={async () => {
              if (await confirm({ title: (mn ? "Устгах уу? " : "Delete ") + row.id })) {
                setLocal((rows) => rows.filter((r) => r.id !== row.id));
                setSelection((keys) => keys.filter((k) => k !== row.id));
              }
            }}
          >
            {mn ? "Устгах" : "Delete"}
          </Button>
        </div>
      ),
    });
  const pending = mn ? "Хүлээгдэж буй" : "Pending",
    done = mn ? "Батлагдсан" : "Approved";
  return (
    <div style={{ display: "grid", gap: 12, width: "100%", gridTemplateColumns: "minmax(0,1fr)" }}>
      <FilterBar
        labels={
          mn
            ? {
                filters: "Шүүлтүүр",
                apply: "Хэрэгжүүлэх",
                cancel: "Цуцлах",
                clear: "Бүгдийг арилгах",
              }
            : undefined
        }
        fields={[
          {
            type: "select",
            key: "status",
            label: mn ? "Төлөв" : "Status",
            options: [
              { label: pending, value: "pending" },
              { label: done, value: "approved" },
            ],
          },
        ]}
        value={view.filters}
        onChange={(filters) => {
          setSelection([]);
          setView({ ...view, filters });
        }}
      />
      <SavedViews
        label={mn ? "Харагдацын нэр" : undefined}
        saveLabel={mn ? "Хадгалах" : undefined}
        views={views}
        current={view}
        onChange={setViews}
        onApply={(v) => {
          setSelection([]);
          setView(v);
        }}
      />
      {orders === sample && (
        <Button onClick={() => setEditing({ id: "", customer: "", approved: false })}>
          {mn ? "Шинэ захиалга" : "New order"}
        </Button>
      )}
      <DrawerForm
        labels={
          mn
            ? {
                save: "Хадгалах",
                cancel: "Цуцлах",
                discard: "Өөрчлөлтийг орхих уу?",
                error: "Хадгалж чадсангүй",
              }
            : undefined
        }
        open={!!editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        title={mn ? "Захиалга" : "Order"}
        onSave={(values) => {
          const customer = String(values.customer).trim();
          if (!customer) return { customer: mn ? "Нэр оруулна уу" : "Name required" };
          if (editing?.id)
            setLocal((rows) => rows.map((r) => (r.id === editing.id ? { ...r, customer } : r)));
          else {
            setLocal((rows) => [{ id: "SB-" + serial, customer, approved: false }, ...rows]);
            setSerial((n) => n + 1);
          }
          message.success(mn ? "Хадгаллаа" : "Saved");
        }}
      >
        <Input
          name="customer"
          required
          label={mn ? "Харилцагч" : "Customer"}
          defaultValue={editing?.customer}
        />
      </DrawerForm>
      <DataTable
        aria-label={mn ? "Захиалгууд" : "Orders"}
        searchLabel={mn ? "Захиалга эсвэл харилцагч" : "Order or customer"}
        debounceMs={0}
        filters={view.filters}
        columnLayout={view.layout ?? {}}
        onColumnLayoutChange={(layout) => setView({ ...view, layout })}
        renderColumnControls={(layout, update) => (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => update({ ...layout, hidden: layout.hidden?.length ? [] : ["status"] })}
          >
            {layout.hidden?.length
              ? mn
                ? "Төлөв харуулах"
                : "Show status"
              : mn
                ? "Төлөв нуух"
                : "Hide status"}
          </Button>
        )}
        columns={columns}
        loadPage={load}
        selectionMode="multiple"
        selectedKeys={selection}
        onSelectionChange={setSelection}
        renderPageActions={(rows, keys) => (
          <Button
            size="sm"
            onClick={() => {
              const blob = exportCSV(
                rows,
                keys
                  .filter((key) => key !== "actions")
                  .map((key) => ({
                    title: key,
                    value: (row: Order) =>
                      key === "status"
                        ? row.approved || approved.includes(row.id)
                          ? done
                          : pending
                        : row.id + " " + row.customer,
                  })),
              );
              const link = document.createElement("a");
              link.href = URL.createObjectURL(blob);
              link.download = "orders.csv";
              link.click();
              setTimeout(() => URL.revokeObjectURL(link.href), 1000);
            }}
          >
            {mn ? "Хуудас татах (CSV)" : "Export page (CSV)"}
          </Button>
        )}
        renderBulkActions={(keys, clear) => (
          <Button
            disabled={!!busy}
            onClick={async () => {
              const ids = keys.filter(
                (id) => !approved.includes(id) && data.some((r) => r.id === id && !r.approved),
              );
              if (
                !ids.length ||
                !(await confirm({
                  title: mn ? "Сонгосон захиалгыг батлах уу?" : "Approve selected orders?",
                }))
              )
                return;
              setBusy("bulk");
              try {
                for (const id of ids) {
                  await onApprove?.(id);
                  setApproved((old) => [...old, id]);
                }
                clear();
                message.success(done);
              } catch {
                message.error(mn ? "Дахин оролдоно уу" : "Try again");
              } finally {
                setBusy(undefined);
              }
            }}
          >
            {mn ? "Сонгосныг батлах" : "Approve selected"}
          </Button>
        )}
        emptyContent={mn ? "Захиалга олдсонгүй" : "No matching orders"}
      />
    </div>
  );
}
