"use client";

import { Button, Select, confirm, message } from "sabled";

export default function Interactive() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Select
        label="Framework"
        placeholder="Pick one"
        options={[
          { value: "next", label: "Next.js" },
          { value: "vite", label: "Vite" },
        ]}
      />
      <div style={{ display: "flex", gap: 12 }}>
        <Button onClick={() => message.success("Hello from Next.js")}>message()</Button>
        <Button
          color="danger"
          onClick={async () => {
            const ok = await confirm({ title: "Delete?", type: "danger" });
            message.info(ok ? "Deleted" : "Kept");
          }}
        >
          confirm()
        </Button>
      </div>
    </div>
  );
}
