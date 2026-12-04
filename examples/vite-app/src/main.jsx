import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
// Only Button + message are imported: the bundle should contain just these.
import { Button, message, setTheme } from "sabled";

function App() {
  const [dark, setDark] = useState(false);
  return (
    <main style={{ padding: 24, display: "flex", gap: 12 }}>
      <Button color="primary" onClick={() => message.success("Saved!")}>
        Save
      </Button>
      <Button
        variant="bordered"
        onClick={() => {
          setTheme({ mode: dark ? "light" : "dark" });
          setDark(!dark);
        }}
      >
        Toggle dark
      </Button>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
