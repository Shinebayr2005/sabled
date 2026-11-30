import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    // `sabled` is the workspace package; don't pre-bundle (and cache) it, so a
    // rebuild of packages/sabled shows up on the next page reload.
    exclude: ["sabled"],
  },
});
