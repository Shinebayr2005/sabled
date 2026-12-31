// Looks for names the built package uses but never defines. The tests run on the
// source, so they cannot see a fault the minifier makes: TimePicker crashed on
// opening in the published 0.9.50 because terser renamed a variable in one place
// and not in the other.
import { ESLint } from "eslint";
import globals from "globals";

const eslint = new ESLint({
  overrideConfigFile: true,
  ignore: false,
  allowInlineConfig: false,
  overrideConfig: {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        process: "readonly",
        require: "readonly",
        module: "readonly",
        exports: "readonly",
      },
    },
    rules: { "no-undef": "error" },
  },
});
const results = await eslint.lintFiles(["packages/sabled/dist/**/*.js"]);
const faults = results.flatMap((r) =>
  r.messages.map((m) => `${r.filePath}:${m.line}:${m.column} ${m.message}`),
);
if (faults.length) {
  console.error(faults.join("\n"));
  process.exit(1);
}
console.log(`${results.length} built files use only names that exist`);
