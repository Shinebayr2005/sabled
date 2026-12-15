import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Button, DataTable, Form, Input, type DataQuery } from "sabled";

async function loadPage({ search }: DataQuery) {
  const rows = [{ id: "A12" }, { id: "B24" }].filter((row) => row.id.includes(search));
  return { rows, total: rows.length };
}
function Orders() {
  const [saved, setSaved] = useState("");
  return (
    <main>
      <DataTable
        aria-label="Orders"
        columns={[{ key: "id", title: "ID" }]}
        loadPage={loadPage}
        debounceMs={0}
      />
      <Form onSubmit={(values) => setSaved(String(values.id))}>
        <Input label="Order ID" name="id" required />
        <Button type="submit">Save order</Button>
      </Form>
      <output>{saved && "Saved " + saved}</output>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Orders />);
