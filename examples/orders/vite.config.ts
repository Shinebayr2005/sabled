import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const dist = (path: string) =>
  fileURLToPath(new URL("../../packages/sabled/dist/esm/" + path, import.meta.url));

// `npm run dev` tests the library's local build (packages/sabled/dist);
// `npm run dev:npm` and `build` use the published package, as an app would.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve:
    mode === "workspace"
      ? {
          alias: [
            { find: /^sabled$/, replacement: dist("index.js") },
            { find: /^sabled\/locales$/, replacement: dist("locales/index.js") },
          ],
        }
      : undefined,
}));
