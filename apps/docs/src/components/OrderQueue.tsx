import { useState } from "react";
import { Button, Chip, Input, Table, confirm, message, type TableColumn } from "sabled";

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
  const [query, setQuery] = useState("");
  const [approved, setApproved] = useState<string[]>([]);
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
          {row.customer}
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
  const rows = orders.filter((row) =>
    (row.id + " " + row.customer).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div style={{ display: "grid", gap: 16, width: "100%", minWidth: 0 }}>
      <Input
        label={mn ? "Захиалга эсвэл харилцагч" : "Order or customer"}
        value={query}
        onValueChange={setQuery}
      />
      <Table
        aria-label={mn ? "Захиалгууд" : "Orders"}
        columns={columns}
        data={rows}
        emptyContent={mn ? "Захиалга олдсонгүй" : "No matching orders"}
      />
    </div>
  );
}
