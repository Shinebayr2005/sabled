import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Button, DatePicker, Modal, Select, Tooltip, message } from "sabled";

// A small app with portals, floating panels and toasts, run under a strict CSP.
const App = () => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    message.success("Saved");
  }, []);
  return (
    <main style={{ padding: 24, display: "grid", gap: 16, maxWidth: 320 }}>
      <Button color="primary" onClick={() => setOpen(true)}>
        Open modal
      </Button>
      <Tooltip content="Help text">
        <Button>Hover me</Button>
      </Tooltip>
      <Select
        label="Fruit"
        options={[
          { value: "a", label: "Apple" },
          { value: "b", label: "Banana" },
        ]}
      />
      <DatePicker label="Date" />
      <Modal open={open} onClose={() => setOpen(false)} title="Strict CSP">
        Content
      </Modal>
    </main>
  );
};

createRoot(document.getElementById("root")!).render(<App />);
