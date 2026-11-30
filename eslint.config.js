import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import jsxA11y from "eslint-plugin-jsx-a11y";
import { defineConfig, globalIgnores } from "eslint/config";

/**
 * Raw palette classes (bg-gray-100, text-white, ...) bypass the design tokens,
 * so they don't follow theme overrides or dark mode. Library code must use
 * semantic token classes instead (bg-content1, text-foreground, bg-default-100).
 */
const RAW_COLOR =
  /(?:^|[\s:"'`])(?:bg|text|border(?:-[tblrxy])?|ring|from|via|to|fill|stroke|outline|divide|shadow)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})(?![\w-])/;

const sabledPlugin = {
  rules: {
    "no-raw-colors": {
      meta: {
        type: "suggestion",
        docs: { description: "Disallow raw Tailwind palette colors; use semantic tokens." },
        messages: {
          raw: "Raw palette color '{{match}}' — use a semantic token class (bg-content1, text-foreground, bg-default-100, ...).",
        },
        schema: [],
      },
      create(context) {
        const check = (node, text) => {
          if (typeof text !== "string") return;
          const m = text.match(RAW_COLOR);
          if (m) context.report({ node, messageId: "raw", data: { match: m[0].trim() } });
        };
        return {
          Literal: (node) => check(node, node.value),
          TemplateElement: (node) => check(node, node.value.cooked),
        };
      },
    },
  },
};

/*
 * Rules that the current code base still violates. They are "warn" so CI can
 * gate on everything else today; each is promoted to "error" in the roadmap
 * phase that fixes it (see ROADMAP.md). Do not add rules here to silence new code.
 */
const PHASE_1_DEBT = {
  "sabled/no-raw-colors": "warn",
};
const PHASE_2_DEBT = {
  "jsx-a11y/click-events-have-key-events": "warn",
  "jsx-a11y/no-static-element-interactions": "warn",
  "jsx-a11y/no-noninteractive-element-interactions": "warn",
  "jsx-a11y/no-noninteractive-tabindex": "warn",
  "jsx-a11y/role-supports-aria-props": "warn",
  "jsx-a11y/interactive-supports-focus": "warn",
  "react-hooks/set-state-in-effect": "warn",
  "react-hooks/immutability": "warn",
  "react-hooks/preserve-manual-memoization": "warn",
};

export default defineConfig([
  globalIgnores(["**/dist", "**/coverage", "**/node_modules"]),
  {
    files: ["**/*.{ts,tsx,js,mjs,cjs}"],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
      ],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended],
  },
  // Library
  {
    files: ["packages/sabled/src/**/*.{ts,tsx}"],
    extends: [jsxA11y.flatConfigs.recommended],
    plugins: { sabled: sabledPlugin },
    rules: {
      "sabled/no-raw-colors": "error",
      ...PHASE_1_DEBT,
      ...PHASE_2_DEBT,
    },
  },
  // Tests may use anything
  {
    files: ["packages/sabled/test/**"],
    rules: { "sabled/no-raw-colors": "off" },
  },
  // Docs site
  {
    files: ["apps/docs/src/**/*.{ts,tsx}"],
    extends: [reactRefresh.configs.vite],
  },
]);
