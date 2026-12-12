import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
// Load responsive docs utilities after the component styles imported by App.
import "./index.css";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);
if (root.hasAttribute("data-prerendered") && location.pathname === "/") hydrateRoot(root, app);
else createRoot(root).render(app);
