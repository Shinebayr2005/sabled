// Presses the keys of research/screen-reader-log.md with a screen reader running
// and checks what it says: NVDA on Windows, VoiceOver on macOS. Needs Guidepup,
// which is not a dependency of this repository (.github/workflows/screen-reader.yml):
//
//   npm i --no-save @guidepup/guidepup && npx @guidepup/setup setup && npx @guidepup/setup install
//   node scripts/screen-reader/run.mjs [--browser=firefox] [--only=select]
//
// --keys-only presses the same keys without a screen reader, on any system,
// and prints what has focus: enough to check the steps themselves.
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import * as playwright from "@playwright/test";
import { createServer } from "vite";

const arg = (name) =>
  process.argv.find((a) => a.startsWith("--" + name + "="))?.slice(name.length + 3);
const keysOnly = process.argv.includes("--keys-only");
const mac = process.platform === "darwin";
const readerName = mac ? "voiceover" : "nvda";
const browserName = arg("browser") ?? (mac ? "webkit" : "chromium");

// With NVDA the first Escape in a text field leaves focus mode; the second one
// reaches the page.
const escape = (...said) => (mac ? [["Escape", ...said]] : [["Escape"], ["Escape", ...said]]);

// [keys, what must be said]: every pattern has to match the speech of its step
const CASES = {
  button: [["Tab", /save/i, /button/i]],
  input: [
    ["Tab", /email/i, /edit/i],
    ["type:abc"],
    ["Tab"],
    ["Shift+Tab", /email/i, /invalid/i, /enter an email address/i],
  ],
  select: [
    ["Tab", /team size/i, /combo ?box/i, /collapsed/i],
    ["ArrowDown", /expanded/i],
    ["ArrowDown", /small/i],
    ["ArrowDown", /medium/i],
    ["Enter", /collapsed/i],
    ["Shift+Tab"],
    ["Tab", /team size/i, /medium/i],
  ],
  combobox: [
    ["Tab", /size/i, /combo ?box/i],
    ["type:l"],
    ["ArrowDown", /large/i],
    ["Enter"],
    ["Shift+Tab"],
    ["Tab", /large/i],
  ],
  checkbox: [
    ["Tab", /accept terms/i, /check ?box/i, /not checked|unchecked/i],
    ["Space", /(?<!not )\bchecked/i],
  ],
  radio: [
    ["Tab", /plan/i, /free/i, /radio button/i, /1 of 3/i],
    ["ArrowDown", /pro/i, /checked|selected/i, /2 of 3/i],
  ],
  switch: [
    ["Tab", /notifications/i, /switch/i, /off|not (checked|pressed)/i],
    ["Space", /\bon\b|(?<!not )(checked|pressed)/i],
  ],
  slider: [
    ["Tab", /volume/i, /slider/i, /40/],
    ["ArrowRight", /41/],
  ],
  tabs: [
    ["Tab", /profile/i, /tab/i, /selected/i, /1 of 3/i],
    ["ArrowRight", /billing/i, /selected/i, /2 of 3/i],
    ["Tab", /billing/i],
  ],
  accordion: [
    ["Tab", /shipping/i, /button/i, /collapsed/i],
    ["Enter", /expanded/i],
  ],
  modal: [
    ["Tab", /open settings/i],
    ["Enter", /settings/i, /dialog/i],
    ["Escape", /open settings/i],
  ],
  drawer: [
    ["Tab", /open settings/i],
    ["Enter", /settings/i, /dialog/i],
    ["Escape", /open settings/i],
  ],
  dropdown: [
    ["Tab", /actions/i, /button/i, /collapsed|menu|submenu/i],
    // VoiceOver says "in a menu" and stands on the item
    ["Enter", /edit/i, /1 of 3|on: edit menu item/i],
    ["ArrowDown", /copy/i, /2 of 3/i],
    ["Escape", /actions/i],
  ],
  tooltip: [["Tab", /save/i, /button/i, /saves your draft/i]],
  message: [
    ["Tab"],
    ["Enter", /changes saved/i],
    ["Tab"],
    ["Enter", /no connection/i, /^(?!.*no connection.*no connection)/i],
    ["Tab"],
    ["Enter", /report ready/i, /12 pages/i],
    ["Tab"],
    ["Enter", /upload failed/i],
  ],
  "date-picker": [
    ["Tab", /due date/i, /12/],
    ["Enter", /march/i, /12/],
    ["ArrowRight", /13/],
    ["Enter", /due date/i, /mar(ch)? 13/i],
  ],
  table: [
    ["Tab", /select all/i, /check ?box/i, /not checked|unchecked/i],
    ["Tab", /name/i, /button/i],
    ["Enter", /ascending/i],
    ["Tab", /check ?box/i, /ada|select/i],
    ["Space", /(?<!not )\b(checked|selected)/i],
  ],
  pagination: [
    // VoiceOver names a landmark in its rotor, not on the way through with Tab
    ["Tab", /pagination.*navigation|navigation.*pagination|list 7 items/i, /page/i],
    ["Tab", /2/],
    ["Enter", /\bcurrent\b|page 2 of 5/i],
  ],
  form: [
    ["Tab", /company/i, /required/i],
    ["Tab", /send/i, /button/i],
    ["Enter", /company/i, /edit/i, /invalid|required|fill/i],
  ],
  "sortable-list": [
    ["Tab", /move design/i, /button/i],
    ["Space", /picked up|grabbed|arrow/i],
    ["ArrowDown", /2 of 3/i],
    ["Space", /dropped|moved/i, /2 of 3/i],
  ],
  tree: [
    ["Tab", /documents/i, /collapsed|closed/i, /1 of 2|level 1/i],
    ["ArrowRight", /expanded|open/i],
    ["ArrowDown", /resume/i, /1 of 2|level 2/i],
  ],
  "tree-select": [
    ["Tab", /folder/i, /select/i, /button|combo ?box/i],
    ["Enter", /documents/i],
    ["ArrowDown", /pictures/i],
    ["Enter", /folder/i, /pictures/i],
  ],
  cascader: [
    ["Tab", /place/i, /button|combo ?box/i],
    ["Enter", /mongolia/i],
    ["ArrowDown", /japan/i],
    ["ArrowRight", /tokyo/i],
    ["Enter", /place/i, /tokyo/i],
  ],
  "command-palette": [
    [mac ? "Meta+k" : "Control+k", /command/i, /new file|combo ?box|edit/i],
    ["ArrowDown", /file/i],
    ...escape(/start/i),
  ],
  transfer: [
    ["Tab", /select all/i, /check ?box/i],
    ["Tab", /read/i, /check ?box/i],
    ["Space", /(?<!not )\bchecked/i],
    ["Tab", /write/i],
    ["Tab", /move 1/i, /button/i],
    ["Enter", /moved read to selected/i],
  ],
  stepper: [["Tab", /address/i], ["Tab"], ["Enter", /payment/i]],
  carousel: [
    ["Tab", /photos|lake|slide/i],
    ["Tab", /slide/i, /button/i],
    ["Enter", /steppe|2 of 2/i],
  ],
  "segmented-control": [
    ["Tab", /day/i, /radio/i, /1 of 3/i],
    ["ArrowRight", /week/i, /2 of 3/i],
  ],
  "toggle-group": [
    ["Tab", /bold/i, /button/i],
    ["Space", /pressed|\bon\b|selected/i],
    ["Tab", /italic/i],
  ],
  "tags-input": [
    ["Tab", /skills/i, /edit/i],
    ["type:react"],
    ["Enter", /react added/i],
    ["Backspace", /react removed/i],
  ],
  editable: [
    ["Tab", /name/i, /ada/i, /button/i],
    // VoiceOver starts with the selected text and leaves out the name
    ["Enter", /name|ada/i, /edit|text field/i],
    ...escape(/name/i, /button/i),
  ],
  "copy-button": [
    ["Tab", /copy/i, /button/i],
    ["Enter", /copied/i],
  ],
  splitter: [
    ["Tab", /resize panel 1/i, /splitter|separator/i],
    // NVDA keeps the arrow for itself until NVDA+Space: research/screen-reader-log.md
    mac ? ["ArrowRight", /3[1-9]%|40%/] : ["ArrowRight"],
  ],
  upload: [["Tab", /upload|file|drop/i, /button/i]],
  popconfirm: [
    ["Tab", /delete/i, /button/i],
    ["Enter", /delete row/i, /dialog/i],
    ["Escape", /delete/i, /button/i],
  ],
  "context-menu": [
    ["Tab", /report/i],
    ["Shift+F10", /rename/i],
    ["ArrowDown", /share/i],
    ["Escape", /report/i],
  ],
  "time-picker": [
    ["Tab", /start time/i, /9:30/],
    ["Enter", /0?9/],
    ["ArrowDown", /10/],
    ["Escape", /start time/i],
  ],
  "date-range-picker": [
    ["Tab", /trip/i, /12/, /15, 2026/],
    ["Enter", /march/i, /12/],
    ["ArrowRight", /13/],
    ["Escape", /trip/i],
  ],
  "color-picker": [
    ["Tab", /saturation/i, /slider/i],
    ["ArrowRight", /68/],
    // Chromium has a button for the eyedropper first
    ["Tab", /hue|pick a colour/i],
  ],
  rating: [
    ["Tab", /score/i, /slider/i, /2/],
    ["ArrowRight", /3/],
  ],
  "pin-input": [
    ["Tab", ...(mac ? [] : [/code/i]), /character 1 of 4/i],
    ["type:7", /character 2 of 4/i],
  ],
  "number-input": [
    ["Tab", /guests/i, /2/],
    ["ArrowUp", /3/],
  ],
};

const guidepup = keysOnly ? {} : (await import("@guidepup/guidepup")).default;
const reader = mac ? guidepup.voiceOver : guidepup.nvda;
const server = await createServer({
  configFile: false,
  root: resolve("scripts/screen-reader"),
  server: { port: 5290, strictPort: true, fs: { allow: [resolve(".")] } },
  esbuild: { jsx: "automatic" },
  optimizeDeps: {
    include: ["react", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
  logLevel: "warn",
});
await server.listen();
const browser = await playwright[browserName].launch({ headless: keysOnly });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));

// VoiceOver starts on whatever is in front, which on a fresh machine is Finder
const APP_IDS = {
  chromium: "com.google.chrome.for.testing",
  firefox: "org.mozilla.nightlyunofficial",
  webkit: "org.webkit.Playwright",
};
const toFront = async () => {
  if (mac && !keysOnly) await guidepup.macOSActivateId(APP_IDS[browserName]);
  await page.bringToFront();
};

const press = (keys) => {
  const target = keysOnly ? page.keyboard : reader;
  if (keys.startsWith("type:")) return target.type(keys.slice(5));
  return target.press(keys, keysOnly ? undefined : { capture: true });
};
const focused = () =>
  page.evaluate(() => {
    const e = document.activeElement;
    return [e.tagName, e.getAttribute("role"), e.getAttribute("aria-label"), e.textContent]
      .filter(Boolean)
      .join(" ")
      .slice(0, 80);
  });

const results = [];
const only = arg("only") ? arg("only").split(",") : undefined;
try {
  await page.goto("http://localhost:5290/");
  await page.bringToFront();
  if (!keysOnly) {
    // report every phrase, not only the first after a key
    await reader.start({ capture: true });
    await toFront();
    // give the browser window the keyboard, as a click into the page does
    await page.locator("#start").click();
  }
  const run = async (id, steps) => {
    const list = [];
    await page.goto("http://localhost:5290/?c=" + id);
    await page.locator("#start").waitFor();
    if (mac) await toFront();
    await page.locator("#start").focus();
    await page.waitForTimeout(keysOnly ? 50 : 1500);
    for (const [keys, ...expected] of steps) {
      await reader?.clearSpokenPhraseLog();
      await press(keys);
      await page.waitForTimeout(keysOnly ? 250 : mac ? 1200 : 500);
      let said = keysOnly ? "" : (await reader.spokenPhraseLog()).join(" | ");
      // the log can miss a phrase that the next one cuts short; the item under
      // VoiceOver's cursor is still what the user is on
      if (mac && !keysOnly) said += ` | on: ${await reader.itemText()}`;
      const missing = keysOnly ? [] : expected.filter((re) => !re.test(said)).map(String);
      list.push({ id, keys, said, missing, focus: await focused() });
    }
    return list;
  };
  for (const [id, steps] of Object.entries(CASES)) {
    if (only && !only.includes(id)) continue;
    let list = await run(id, steps);
    // a key can get lost while the screen reader is still reading the new page
    if (list.some((r) => r.missing.length)) {
      console.log(
        `     ${id}: trying again after ${list.filter((r) => r.missing.length).length} misses`,
      );
      list = await run(id, steps);
    }
    results.push(...list);
    for (const { keys, said, missing, focus } of list)
      console.log(
        `${missing.length ? "FAIL" : "ok  "} ${id} [${keys}] ${keysOnly ? focus : said}` +
          (missing.length ? `\n     missing ${missing.join(" ")} (focus: ${focus})` : ""),
      );
  }
} finally {
  if (mac && !keysOnly) {
    mkdirSync("dist/screen-reader", { recursive: true });
    execFileSync("screencapture", ["-x", "dist/screen-reader/screen.png"]);
  }
  await reader?.stop();
  await browser.close();
  await server.close();
}
mkdirSync("dist/screen-reader", { recursive: true });
writeFileSync(
  `dist/screen-reader/${readerName}-${browserName}.json`,
  JSON.stringify(results, null, 2),
);
const failed = results.filter((r) => r.missing.length);
if (errors.length) console.error(errors.join("\n"));
console.log(`${results.length - failed.length} of ${results.length} steps as expected`);
process.exit(failed.length || errors.length ? 1 : 0);
