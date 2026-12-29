import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { setLocale } from "sabled";
import { mn } from "sabled/locales";
import App from "./App";
import "./index.css";

setLocale(mn);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
