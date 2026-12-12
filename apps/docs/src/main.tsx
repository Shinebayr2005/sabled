import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { InitialPath } from "./router";
import App from "./App.tsx";
// Load responsive docs utilities after the component styles imported by App.
import "sabled/styles.css";
import "./index.css";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <InitialPath.Provider value={location.pathname}>
      <App />
    </InitialPath.Provider>
  </StrictMode>
);
if (root.hasAttribute("data-prerendered")) hydrateRoot(root, app);
else createRoot(root).render(app);
