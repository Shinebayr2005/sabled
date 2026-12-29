import { useState } from "react";
import {
  Button,
  DateRangePicker,
  DonutChart,
  DrawerForm,
  Input,
  Table,
  TimePicker,
  message,
  notification,
} from "sabled";

/** QA scenes for what examples/orders found: /plain.html?realapp */
export default function RealApp() {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState("");
  const columns = Array.from({ length: 8 }, (_, i) => ({
    key: "c" + i,
    title: "Column " + i,
    width: 160,
  }));
  return (
    <main style={{ display: "grid", gap: 16, padding: 12, gridTemplateColumns: "minmax(0, 1fr)" }}>
      <Input label="Name" />
      <DateRangePicker aria-label="Period" />
      <TimePicker aria-label="Time" />
      <Button onClick={() => message.success({ text: "Saved", persistent: true, closable: true })}>
        Message
      </Button>
      <Button
        onClick={() => notification.success({ title: "Deleted", description: "Undo", duration: 0 })}
      >
        Notify
      </Button>
      <Button onClick={() => setOpen(true)}>Edit</Button>
      <p data-testid="opened">{opened}</p>
      <Table aria-label="Empty" columns={columns} data={[]} emptyContent="Nothing found" />
      <Table
        aria-label="Orders"
        columns={columns}
        data={[{ id: "a", c0: "First" }]}
        selectionMode="multiple"
        selectOnRowClick={false}
        onRowAction={(key) => setOpened(String(key))}
      />
      <DonutChart
        aria-label="States"
        data={[
          { name: "Done", value: 3, color: "success" },
          { name: "Off", value: 1, color: "danger" },
        ]}
      />
      <DrawerForm
        open={open}
        onOpenChange={setOpen}
        title="Edit order"
        onSave={() => Promise.reject(new Error("offline"))}
      >
        <Input name="note" label="Note" />
      </DrawerForm>
    </main>
  );
}
