// Scenes for scripts/check-renders.mjs. Each takes a size, so a test can tell
// whether one change re-renders work that grows with the number of items.
import "./renders-hook.js";
import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { DataTable, Form, Input, Select } from "sabled";

const SCENES = {
  // Uncontrolled form: typing in one field should touch that field only.
  form: (n) => (
    <Form>
      {Array.from({ length: n }, (_, i) => (
        <Input key={i} name={`f${i}`} label={`Field ${i}`} />
      ))}
    </Form>
  ),
  select: (n) => (
    <Select
      aria-label="Item"
      options={Array.from({ length: n }, (_, i) => ({ value: `v${i}`, label: `Item ${i}` }))}
    />
  ),
  table: (n) => {
    const rows = Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Row ${i + 1}` }));
    const loadPage = async ({ page, pageSize }) => ({
      rows: rows.slice((page - 1) * pageSize, page * pageSize),
      total: rows.length,
    });
    return (
      <DataTable
        aria-label="Rows"
        columns={[
          { key: "id", title: "ID" },
          { key: "name", title: "Name" },
        ]}
        rowKey="id"
        pageSize={n}
        debounceMs={0}
        selectionMode="multiple"
        loadPage={loadPage}
      />
    );
  },
};

let root;
window.SCENES = {
  mount(name, n) {
    document.body.innerHTML = "<main></main>";
    root?.unmount();
    root = createRoot(document.querySelector("main"));
    flushSync(() => root.render(SCENES[name](n)));
  },
};
