// Renders the same controls in Sabled and HeroUI, light theme, and measures
// what makes them look alike or not: size, padding, radius, type, and the
// keyboard focus ring. Writes research/design-compare.json and one screenshot
// per library to research/design/.
//
//   npm ci --prefix bench/compare && npm run build && node bench/compare/design.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { bundleEntry, cleanEntries } from "./build.mjs";

const scenes = {
  sabled: `
import { Avatar, Button, Card, Checkbox, Chip, Input, Select, Switch, Tabs, Tab } from "sabled";
export const scene = (
  <>
    <div data-m="button"><Button color="primary">Save</Button></div>
    <div data-m="button-default"><Button>Cancel</Button></div>
    <div data-m="input"><Input label="Name" placeholder="Name" /></div>
    <div data-m="select"><Select label="Fruit" placeholder="Fruit" options={[{ value: "a", label: "Apple" }]} /></div>
    <div data-m="checkbox"><Checkbox>Remember me</Checkbox></div>
    <div data-m="switch"><Switch>Wi-Fi</Switch></div>
    <div data-m="chip"><Chip>Beta</Chip></div>
    <div data-m="tabs"><Tabs aria-label="Media"><Tab key="a" id="a" title="Photos">P</Tab><Tab key="b" id="b" title="Music">M</Tab></Tabs></div>
    <div data-m="card"><Card>Card body</Card></div>
    <div data-m="avatar"><Avatar name="Ada Lovelace" /></div>
  </>
);`,
  heroui: `
import "./heroui.css";
import { Avatar, Button, Card, Checkbox, Chip, Input, Label, ListBox, Select, Switch, Tabs, TextField } from "@heroui/react";
export const scene = (
  <>
    <div data-m="button"><Button>Save</Button></div>
    <div data-m="button-default"><Button variant="secondary">Cancel</Button></div>
    <div data-m="input"><TextField><Label>Name</Label><Input placeholder="Name" /></TextField></div>
    <div data-m="select"><Select placeholder="Fruit"><Label>Fruit</Label><Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger><Select.Popover><ListBox><ListBox.Item id="a" textValue="Apple">Apple</ListBox.Item></ListBox></Select.Popover></Select></div>
    <div data-m="checkbox"><Checkbox><Checkbox.Control><Checkbox.Indicator /></Checkbox.Control><Checkbox.Content><Label>Remember me</Label></Checkbox.Content></Checkbox></div>
    <div data-m="switch"><Switch><Switch.Control><Switch.Thumb /></Switch.Control><Switch.Content><Label>Wi-Fi</Label></Switch.Content></Switch></div>
    <div data-m="chip"><Chip>Beta</Chip></div>
    <div data-m="tabs"><Tabs><Tabs.ListContainer><Tabs.List aria-label="Media"><Tabs.Tab id="a">Photos<Tabs.Indicator /></Tabs.Tab><Tabs.Tab id="b">Music<Tabs.Indicator /></Tabs.Tab></Tabs.List></Tabs.ListContainer><Tabs.Panel id="a">P</Tabs.Panel><Tabs.Panel id="b">M</Tabs.Panel></Tabs></div>
    <div data-m="card"><Card><Card.Content>Card body</Card.Content></Card></div>
    <div data-m="avatar"><Avatar><Avatar.Fallback>AL</Avatar.Fallback></Avatar></div>
  </>
);`,
};

// The element whose look is measured in each slot: the control itself, not
// its label or wrapper.
const TARGET = {
  button: "button",
  "button-default": "button",
  input: "input",
  select: "button, [role=combobox]",
  checkbox: "[data-slot=checkbox-control], input[type=checkbox]",
  switch: "[data-slot=switch-control], [role=switch]",
  chip: "*",
  tabs: "[role=tab]",
  card: "*",
  avatar: "*",
};

const measure = () =>
  [...document.querySelectorAll("[data-m]")].map((slot) => {
    const name = slot.dataset.m;
    const sel = window.TARGET[name];
    let el = slot.querySelector(sel) ?? slot.firstElementChild;
    // a visually hidden native input: measure the box drawn for it
    if (el instanceof HTMLInputElement && el.getBoundingClientRect().width < 4)
      el = el.nextElementSibling ?? el.parentElement;
    const box = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      name,
      width: Math.round(box.width),
      height: Math.round(box.height),
      padding: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join(" "),
      radius: cs.borderTopLeftRadius,
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      lineHeight: cs.lineHeight,
      background: cs.backgroundColor,
      color: cs.color,
      border: cs.borderTopWidth + " " + cs.borderTopColor,
      shadow: cs.boxShadow,
    };
  });

// Tab to each focusable control and read the ring it draws.
const ring = async (page) => {
  const rings = {};
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Tab");
    const r = await page.evaluate(() => {
      const el = document.activeElement;
      const slot = el?.closest("[data-m]");
      if (!slot) return null;
      // the ring may be drawn on the element or on a visible parent
      // a visually hidden input draws its ring on the next element (peer-focus-visible)
      const hidden = el.getBoundingClientRect().width < 4;
      const cands = (hidden ? [el.nextElementSibling] : [el, el.parentElement]).filter(Boolean);
      const drawn = cands
        .map((c) => getComputedStyle(c))
        .find((cs) => cs.outlineStyle !== "none" || cs.boxShadow !== "none");
      return {
        name: slot.dataset.m,
        outline: drawn
          ? drawn.outlineWidth + " " + drawn.outlineOffset + " " + drawn.outlineColor
          : "none",
        shadow: drawn?.boxShadow ?? "none",
      };
    });
    if (r && !rings[r.name]) rings[r.name] = r;
  }
  return rings;
};

const browser = await chromium.launch();
const results = {};
mkdirSync("research/design", { recursive: true });
try {
  for (const [lib, scene] of Object.entries(scenes)) {
    const source = `import React from "react";
${scene}
import { createRoot } from "react-dom/client";
const root = document.createElement("div");
root.style.cssText = "display:grid;gap:20px;padding:24px;width:360px;font-family:system-ui";
document.body.append(root);
createRoot(root).render(scene);`;
    const { js, css } = await bundleEntry(source, lib === "heroui");
    const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
    page.on("pageerror", (e) => console.error(lib, e.message));
    await page.setContent(
      `<!doctype html><html><head><style>${css}</style></head><body></body></html>`,
    );
    await page.evaluate((t) => (window.TARGET = t), TARGET);
    await page.addScriptTag({ content: js });
    await page.waitForSelector("[data-m=avatar]");
    await page.waitForTimeout(300);
    const rows = await page.evaluate(measure);
    const rings = await ring(page);
    results[lib] = rows.map((row) => ({ ...row, focus: rings[row.name] ?? null }));
    await page.mouse.click(1, 1);
    await page.screenshot({ path: `research/design/${lib}.png`, fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
  cleanEntries();
}
writeFileSync("research/design-compare.json", JSON.stringify(results, null, 2) + "\n");
for (const row of results.sabled) {
  const other = results.heroui.find((r) => r.name === row.name);
  console.log(
    row.name.padEnd(15),
    `h ${row.height}/${other?.height}`.padEnd(12),
    `r ${row.radius}/${other?.radius}`.padEnd(22),
    `fs ${row.fontSize}/${other?.fontSize}`.padEnd(16),
    `fw ${row.fontWeight}/${other?.fontWeight}`.padEnd(12),
    `pad ${row.padding} / ${other?.padding}`,
  );
}
