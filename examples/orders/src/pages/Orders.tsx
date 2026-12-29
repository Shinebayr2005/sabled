import { useCallback, useState } from "react";
import {
  Button,
  DataTable,
  Descriptions,
  Drawer,
  Dropdown,
  Empty,
  FilterBar,
  SavedViews,
  Select,
  Timeline,
  confirm,
  exportCSV,
  message,
  notification,
  useLocalStorage,
  type ColumnLayout,
  type DataFilters,
  type DataQuery,
  type FilterField,
  type TableColumn,
  type TableView,
} from "sabled";
import { STATUS, api, products, statuses, type Order, type Status } from "../api";
import { DownloadIcon, MoreIcon, PlusIcon, TrashIcon } from "../icons";
import StatusChip from "../StatusChip";
import Money from "../Money";
import OrderForm from "./OrderForm";

const money = (value: number) => <Money value={value} />;
const statusOptions = statuses.map((s) => ({ value: s, label: STATUS[s].label }));

const fields: FilterField[] = [
  { key: "status", label: "Төлөв", type: "select", options: statusOptions },
  { key: "from", endKey: "to", label: "Огноо", type: "dates" },
  { key: "min", label: "Доод дүн", type: "number" },
];

const columnsFor = (open: (order: Order) => void): TableColumn<Order>[] => [
  {
    key: "id",
    title: "Дугаар",
    sortable: true,
    width: 110,
    render: (o) => (
      <Button size="sm" variant="ghost" className="-mx-2 px-2" onClick={() => open(o)}>
        {o.id}
      </Button>
    ),
  },
  { key: "customer", title: "Харилцагч", dataIndex: "customer", sortable: true },
  { key: "phone", title: "Утас", dataIndex: "phone" },
  { key: "status", title: "Төлөв", render: (o) => <StatusChip status={o.status} /> },
  { key: "date", title: "Огноо", dataIndex: "date", sortable: true },
  { key: "total", title: "Дүн", align: "end", sortable: true, render: (o) => money(o.total) },
];

const Lines = ({ order }: { order: Order }) => (
  <ul className="space-y-1 text-sm">
    {order.lines.map((l, i) => {
      const p = products.find((x) => x.id === l.productId);
      return (
        <li key={i} className="flex justify-between gap-4">
          <span>
            {p?.name} × {l.quantity}
          </span>
          {money((p?.price ?? 0) * l.quantity)}
        </li>
      );
    })}
  </ul>
);

export default function Orders({
  creating,
  onCreatingChange,
}: {
  creating: boolean;
  onCreatingChange: (open: boolean) => void;
}) {
  const [filters, setFilters] = useState<DataFilters>({});
  const [layout, setLayout] = useState<ColumnLayout>({});
  const [views, setViews] = useLocalStorage<Record<string, TableView>>("orders-views", {
    "Шинэ захиалга": { filters: { status: "new" } },
  });
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState<Order | null>(null);
  const [editing, setEditing] = useState<Order | null>(null);
  const [columns] = useState(() => columnsFor(setOpen));
  const [version, setVersion] = useState(0);
  // a new function after each change makes the table ask for its page again
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const loadPage = useCallback(
    (q: DataQuery, signal: AbortSignal) => api.orders(q, signal),
    [version],
  );
  const reload = () => setVersion((v) => v + 1);

  const attempt = async (work: () => Promise<unknown>) => {
    try {
      await work();
      reload();
      return true;
    } catch (error) {
      message.error((error as Error).message);
      return false;
    }
  };

  const setStatus = async (ids: string[], status: Status) => {
    if (await attempt(() => api.setStatus(ids, status)))
      message.success(`${ids.length} захиалга: ${STATUS[status].label}`);
  };

  const remove = async (ids: string[], done?: () => void) => {
    const yes = await confirm({
      type: "danger",
      title: `${ids.length} захиалга устгах уу?`,
      content: "Устгасны дараа мэдэгдлээс буцааж болно.",
      confirmText: "Устгах",
    });
    if (!yes) return;
    await attempt(async () => {
      const undo = await api.removeOrders(ids);
      setOpen(null);
      done?.();
      notification.success({
        key: "removed",
        title: `${ids.length} захиалга устгалаа`,
        action: (
          <Button
            size="sm"
            variant="flat"
            onClick={() => {
              undo();
              reload();
              notification.close("removed");
            }}
          >
            Буцаах
          </Button>
        ),
      });
    });
  };

  const download = async () => {
    const all = await api.allOrders();
    const url = URL.createObjectURL(
      exportCSV(all, [
        { title: "Дугаар", value: (o) => o.id },
        { title: "Харилцагч", value: (o) => o.customer },
        { title: "Утас", value: (o) => o.phone },
        { title: "Төлөв", value: (o) => STATUS[o.status].label },
        { title: "Огноо", value: (o) => o.date },
        { title: "Дүн", value: (o) => o.total },
      ]),
    );
    const a = Object.assign(document.createElement("a"), { href: url, download: "orders.csv" });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Захиалга</h1>
        <div className="flex gap-2">
          <Button
            variant="outlined"
            startContent={<DownloadIcon />}
            onClick={() => void attempt(download)}
          >
            CSV
          </Button>
          <Button
            color="primary"
            startContent={<PlusIcon />}
            onClick={() => onCreatingChange(true)}
          >
            Захиалга нэмэх
          </Button>
        </div>
      </div>
      <FilterBar fields={fields} value={filters} onChange={setFilters} />
      <SavedViews
        views={views}
        current={{ filters, layout }}
        onChange={setViews}
        onApply={(v) => {
          setFilters(v.filters);
          setLayout(v.layout ?? {});
        }}
      />
      <DataTable
        aria-label="Захиалга"
        columns={columns}
        loadPage={loadPage}
        rowKey="id"
        filters={filters}
        columnLayout={layout}
        onColumnLayoutChange={setLayout}
        defaultSortDescriptor={{ column: "id", direction: "descending" }}
        searchLabel="Дугаар, нэр, утсаар хайх"
        emptyContent={<Empty preset="search" title="Захиалга олдсонгүй" description={null} />}
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        expandedRowRender={(row) => <Lines order={row} />}
        renderBulkActions={(keys, clear) => (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm">{keys.length} сонгосон</span>
            <Dropdown
              items={statusOptions.map((s) => ({ key: s.value, label: s.label }))}
              onAction={(s) => void setStatus(keys, s as Status).then(clear)}
            >
              <Button size="sm" variant="flat">
                Төлөв солих
              </Button>
            </Dropdown>
            <Button
              size="sm"
              variant="flat"
              color="danger"
              startContent={<TrashIcon size={16} />}
              onClick={() => void remove(keys, clear)}
            >
              Устгах
            </Button>
          </div>
        )}
      />

      <Drawer
        open={!!open}
        onClose={() => setOpen(null)}
        title={open && `Захиалга ${open.id}`}
        resizable
        defaultSize="md"
        footer={
          open && (
            <div className="flex w-full items-center gap-2">
              <Dropdown
                aria-label="Бусад үйлдэл"
                items={[{ key: "remove", label: "Устгах", color: "danger" }]}
                onAction={() => void remove([open.id])}
              >
                <Button variant="ghost" iconOnly aria-label="Бусад үйлдэл">
                  <MoreIcon />
                </Button>
              </Dropdown>
              <Button className="ms-auto" variant="outlined" onClick={() => setOpen(null)}>
                Хаах
              </Button>
              <Button
                color="primary"
                onClick={() => {
                  setEditing(open);
                  setOpen(null);
                }}
              >
                Засах
              </Button>
            </div>
          )
        }
      >
        {open && (
          <div className="space-y-6">
            <Select
              label="Төлөв"
              options={statusOptions}
              value={open.status}
              onValueChange={(value) => {
                const status = value as Status;
                setOpen({ ...open, status });
                void setStatus([open.id], status);
              }}
              fullWidth
            />
            <Descriptions
              columns={2}
              items={[
                { label: "Харилцагч", children: open.customer },
                { label: "Утас", children: <a href={"tel:" + open.phone}>{open.phone}</a> },
                { label: "Огноо", children: open.date },
                { label: "Хүргэх өдөр", children: open.deliverOn ?? "Тохироогүй" },
                { label: "Тэмдэглэл", children: open.note || "Байхгүй", span: 2 },
              ]}
            />
            <div>
              <h2 className="mb-2 font-medium">Бараа</h2>
              <Lines order={open} />
              <p className="mt-3 flex justify-between border-t border-zinc-200 pt-3 font-semibold dark:border-zinc-800">
                Нийт {money(open.total)}
              </p>
            </div>
            <Timeline
              items={[
                { title: "Захиалга үүссэн", time: open.date, color: "primary" },
                {
                  title: STATUS[open.status].label,
                  color: open.status === "cancelled" ? "danger" : "success",
                  pending: open.status === "shipping",
                },
              ]}
            />
          </div>
        )}
      </Drawer>

      <OrderForm
        key={editing?.id ?? "new"}
        order={editing}
        open={creating || !!editing}
        onClose={() => {
          setEditing(null);
          onCreatingChange(false);
        }}
        onSaved={(order) => {
          reload();
          message.success(`${order.id} хадгаллаа`);
        }}
      />
    </div>
  );
}
