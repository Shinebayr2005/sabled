import { useRef, useState } from "react";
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
  const [saved, setSaved] = useState("");
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef<{ body: string; key: string } | null>(null);
  const [mounted, setMounted] = useState(true);
  async function save(values: FormValues) {
    setError("");
    setSaved("");
    const body = JSON.stringify(values);
    const id = String(values.id);
    try {
      // A lost response does not tell the client whether the write committed.
      if (pending.current) {
        const status = await fetch("/__qa/status/" + pending.current.key, { cache: "no-store" });
        if (!status.ok) throw Error();
        const { state } = await status.json();
        if (state === "saved") {
          const same = pending.current.body === body;
          pending.current = null;
          if (same) {
            setSaved(id);
            return;
          }
        } else if (state !== "missing") throw Error();
      }
      if (pending.current?.body !== body) pending.current = { body, key: crypto.randomUUID() };
      const response = await fetch("/__qa/save", {
        method: "POST",
        body,
        headers: { "Content-Type": "application/json", "Idempotency-Key": pending.current.key },
      });
      if (response.status === 422) {
        pending.current = null;
        if (input.current?.value === id) {
          setError("Check order ID");
          input.current.focus();
        }
        return;
      }
      if (response.status !== 200) throw Error();
      pending.current = null;
      setSaved(id);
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
        <Input
          ref={input}
          name="id"
          label="Order ID"
          required
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setError("");
            setSaved("");
          }}
          invalid={error === "Check order ID"}
          errorMessage={error === "Check order ID" ? error : undefined}
        />
        <Button type="submit">Send</Button>
      </Form>
      {error === "Try again" && <span role="alert">{error}</span>}
      {saved && saved === draft && <span role="status">Saved</span>}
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
