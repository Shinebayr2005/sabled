import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// `npm run dev` tests the library's local build (packages/sabled/dist, kept
// fresh by its own `npm run dev`); `npm run dev:npm` and `build` use the
// published package from node_modules, as an app would.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve:
    mode === "workspace"
      ? {
          alias: {
            sabled: fileURLToPath(
              new URL("../../packages/sabled/dist/esm/index.js", import.meta.url),
            ),
          },
        }
      : undefined,
}));
