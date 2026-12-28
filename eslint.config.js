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

export default defineConfig([
  globalIgnores([
    "**/dist",
    "**/dist-ssr",
    "**/coverage",
    // answers that are wrong on purpose, to prove the AI-eval graders reject them
    "scripts/agent-eval-wrong",
    "**/node_modules",
    "examples/**",
    ".claude/**",
  ]),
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
    },
  },
  // Tests may use anything
  {
    files: ["packages/sabled/test/**"],
    rules: { "sabled/no-raw-colors": "off" },
  },
  // check:release wants every browser test to pass the first time: none skipped, none timed
  {
    files: ["e2e/**"],
    ignores: ["e2e/axe.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          name: "@axe-core/playwright",
          message: "Import AxeBuilder from ./axe: Playwright's Firefox crashes without it.",
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "CallExpression[callee.property.name=/^(skip|fixme|only)$/][callee.object.name=/^(test|describe)$/], CallExpression[callee.property.name=/^(skip|only)$/][callee.object.property.name='describe']",
          message: "check:release accepts no skipped test: write a variant for that browser.",
        },
        {
          selector: "CallExpression[callee.property.name='waitForTimeout']",
          message: "Wait for what should happen (settled(), expect.poll), not for a time.",
        },
      ],
    },
  },
  // Docs site
  {
    files: ["apps/docs/src/**/*.{ts,tsx}"],
    extends: [reactRefresh.configs.vite],
  },
]);
