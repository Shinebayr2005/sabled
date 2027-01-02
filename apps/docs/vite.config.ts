import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { pageProps } from "./page-props";

export default defineConfig(({ command }) => ({
  plugins: [pageProps(), react(), tailwindcss()],
  resolve: {
    // Watch source in dev so rebuilding dist cannot leave stale named exports.
    // Production builds still exercise the packaged entry point.
    alias:
      command === "serve"
        ? [
            {
              find: /^sabled$/,
              replacement: fileURLToPath(
                new URL("../../packages/sabled/src/index.ts", import.meta.url),
              ),
            },
            {
              find: /^sabled\/locales$/,
              replacement: fileURLToPath(
                new URL("../../packages/sabled/src/locales/index.ts", import.meta.url),
              ),
            },
          ]
        : [],
  },
  optimizeDeps: { exclude: ["sabled"] },
}));
