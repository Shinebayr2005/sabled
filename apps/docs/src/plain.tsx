import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import PlainApp from "./PlainApp";

// Note: no docs CSS is imported here on purpose.
if (new URLSearchParams(location.search).has("dark")) {
  document.documentElement.classList.add("dark");
  document.body.style.background = "#0b0b0d";
  document.body.style.color = "#fafafa";
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PlainApp />
  </StrictMode>,
);
