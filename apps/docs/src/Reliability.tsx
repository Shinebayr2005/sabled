import { useState } from "react";
import {
  Button,
  DataTable,
  Form,
  Input,
  Modal,
  Select,
  type DataQuery,
  type FormValues,
} from "sabled";

async function loadPage(query: DataQuery, signal: AbortSignal) {
  const response = await fetch("/__qa/orders?search=" + encodeURIComponent(query.search), {
    signal,
  });
  if (!response.ok) throw Error("Service unavailable");
  return response.json() as Promise<{ rows: { id: string }[]; total: number }>;
}

export default function Reliability() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [mounted, setMounted] = useState(true);
  async function save(values: FormValues) {
    setError("");
    try {
      const response = await fetch("/__qa/save", { method: "POST", body: JSON.stringify(values) });
      if (!response.ok) {
        setError(response.status === 422 ? "Check order ID" : "Try again");
        return;
      }
      setSaved(true);
    } catch {
      setError("Try again");
    }
  }
  return (
    <main style={{ maxWidth: 480 }}>
      <Button onClick={() => setOpen(true)}>Details</Button>
      <Modal open={open} title="Details" onClose={() => setOpen(false)}>
        <Select
          label="State"
          options={[
            { value: 1, label: "New" },
            { value: 2, label: "Paid" },
          ]}
        />
      </Modal>
      <Form onSubmit={save}>
        <Input name="id" label="Order ID" required invalid={!!error} errorMessage={error} />
        <Button type="submit">Send</Button>
      </Form>
      {saved && <span role="status">Saved</span>}
      <Button onClick={() => setMounted(!mounted)}>Toggle orders</Button>
      {mounted && (
        <DataTable
          aria-label="Orders"
          columns={[{ key: "id", title: "ID" }]}
          debounceMs={0}
          loadPage={loadPage}
        />
      )}
    </main>
  );
}
