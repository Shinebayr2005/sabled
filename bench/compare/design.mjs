// Renders twenty components in Sabled and HeroUI and measures what makes them
// look alike or not. Default, selected and disabled come from props; hover and
// keyboard focus are real, and recorded as the styles that changed. Motion is
// off, so nothing is read halfway through a transition.
//
// The window is 1280 px wide: HeroUI's controls are 4 px taller below 768 px.
//
//   npm ci --prefix bench/compare && npm run build && node bench/compare/design.mjs
//
// Writes research/design-compare.json and research/design/<library>-<theme>.png.
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { bundleEntry, cleanEntries } from "./build.mjs";

// name: [what to measure in Sabled, in HeroUI]
const PARTS = {
  button: ["button", "button"],
  input: ["input", "input"],
  textarea: ["textarea", "textarea"],
  select: ["[role=combobox]", "button"],
  checkbox: ["input", "[data-slot=checkbox-control]"],
  radio: ["input + *", "[data-slot=radio-control]"],
  switch: ["input + *", "[data-slot=switch-control]"],
  slider: ["[role=slider]", "[data-slot=slider-thumb]"],
  tabs: ["[role=tab]", "[role=tab]"],
  accordion: ["button span span", "button"],
  pagination: ["button[aria-current]", "[aria-current]"],
  progress: ["[role=progressbar] > :last-child", "[data-slot=progress-bar-track]"],
  avatar: [":scope > *", ":scope > *"],
  badge: [":scope > * > :last-child", "[data-slot=badge]"],
  chip: [":scope > *", ":scope > *"],
  card: [":scope > *", ":scope > *"],
  alert: [":scope > *", ":scope > *"],
  table: ["td", "td"],
  breadcrumbs: ["a", "a"],
  link: ["a", "a"],
};

const slot = (name, body, state = "default") =>
  `<div data-m="${name}" data-s="${state}">${body}</div>`;

const scenes = {
  sabled: `
import { Accordion, AccordionItem, Alert, Avatar, Badge, Breadcrumbs, Button, Card, Checkbox, Chip, Input, Link, Pagination, Progress, Radio, RadioGroup, Select, Slider, Switch, Tab, Table, Tabs, Textarea } from "sabled";
const fruit = [{ value: "a", label: "Apple" }];
export const scene = (<>
${slot("button", `<Button color="primary">Save</Button>`)}
${slot("button", `<Button color="primary" disabled>Save</Button>`, "disabled")}
${slot("input", `<Input label="Name" defaultValue="Ada" />`)}
${slot("input", `<Input label="Name" defaultValue="Ada" disabled />`, "disabled")}
${slot("textarea", `<Textarea label="Notes" defaultValue="Hello" />`)}
${slot("select", `<Select label="Fruit" options={fruit} defaultValue="a" fullWidth />`)}
${slot("select", `<Select label="Fruit" options={fruit} defaultValue="a" fullWidth disabled />`, "disabled")}
${slot("checkbox", `<Checkbox>Remember me</Checkbox>`)}
${slot("checkbox", `<Checkbox defaultChecked>Remember me</Checkbox>`, "selected")}
${slot("checkbox", `<Checkbox disabled>Remember me</Checkbox>`, "disabled")}
${slot("radio", `<RadioGroup aria-label="Plan"><Radio value="a">Free</Radio></RadioGroup>`)}
${slot("radio", `<RadioGroup aria-label="Plan" defaultValue="a"><Radio value="a">Free</Radio></RadioGroup>`, "selected")}
${slot("switch", `<Switch>Wi-Fi</Switch>`)}
${slot("switch", `<Switch defaultChecked>Wi-Fi</Switch>`, "selected")}
${slot("switch", `<Switch disabled>Wi-Fi</Switch>`, "disabled")}
${slot("slider", `<Slider label="Volume" defaultValue={30} />`)}
${slot("tabs", `<Tabs aria-label="Media"><Tab key="a" id="a" title="Photos">P</Tab><Tab key="b" id="b" title="Music">M</Tab></Tabs>`)}
${slot("accordion", `<Accordion><AccordionItem key="a" id="a" title="Shipping">Body</AccordionItem></Accordion>`)}
${slot("pagination", `<Pagination total={3} />`)}
${slot("progress", `<Progress value={40} label="Loading" />`)}
${slot("avatar", `<Avatar name="Ada Lovelace" />`)}
${slot("badge", `<Badge content={5}><Avatar name="Ada Lovelace" /></Badge>`)}
${slot("chip", `<Chip>Beta</Chip>`)}
${slot("card", `<Card>Card body</Card>`)}
${slot("alert", `<Alert title="Saved" description="All changes are stored." />`)}
${slot("table", `<Table aria-label="People" columns={[{ key: "name", title: "Name" }]} data={[{ id: "1", name: "Ada" }]} />`)}
${slot("breadcrumbs", `<Breadcrumbs items={[{ label: "Home", href: "#h" }, { label: "Docs" }]} />`)}
${slot("link", `<Link href="#l">Read more</Link>`)}
</>);`,
  heroui: `
import "./heroui.css";
import { Accordion, Alert, Avatar, Badge, Breadcrumbs, Button, Card, Checkbox, Chip, Input, Label, Link, ListBox, Pagination, ProgressBar, Radio, RadioGroup, Select, Slider, Switch, Table, Tabs, TextArea, TextField } from "@heroui/react";
const Pick = (p) => <Select defaultValue="a" fullWidth {...p}><Label>Fruit</Label><Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger><Select.Popover><ListBox><ListBox.Item id="a" textValue="Apple">Apple</ListBox.Item></ListBox></Select.Popover></Select>;
const Check = (p) => <Checkbox {...p}><Checkbox.Content><Checkbox.Control><Checkbox.Indicator /></Checkbox.Control>Remember me</Checkbox.Content></Checkbox>;
const Plan = (p) => <RadioGroup aria-label="Plan" {...p}><Radio value="a"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>Free</Radio.Content></Radio></RadioGroup>;
const Wifi = (p) => <Switch {...p}><Switch.Content><Switch.Control><Switch.Thumb /></Switch.Control>Wi-Fi</Switch.Content></Switch>;
export const scene = (<>
${slot("button", `<Button>Save</Button>`)}
${slot("button", `<Button isDisabled>Save</Button>`, "disabled")}
${slot("input", `<TextField defaultValue="Ada"><Label>Name</Label><Input /></TextField>`)}
${slot("input", `<TextField defaultValue="Ada" isDisabled><Label>Name</Label><Input /></TextField>`, "disabled")}
${slot("textarea", `<TextField defaultValue="Hello"><Label>Notes</Label><TextArea /></TextField>`)}
${slot("select", `<Pick />`)}
${slot("select", `<Pick isDisabled />`, "disabled")}
${slot("checkbox", `<Check />`)}
${slot("checkbox", `<Check defaultSelected />`, "selected")}
${slot("checkbox", `<Check isDisabled />`, "disabled")}
${slot("radio", `<Plan />`)}
${slot("radio", `<Plan defaultValue="a" />`, "selected")}
${slot("switch", `<Wifi />`)}
${slot("switch", `<Wifi defaultSelected />`, "selected")}
${slot("switch", `<Wifi isDisabled />`, "disabled")}
${slot("slider", `<Slider defaultValue={30}><Label>Volume</Label><Slider.Output /><Slider.Track><Slider.Fill /><Slider.Thumb /></Slider.Track></Slider>`)}
${slot("tabs", `<Tabs><Tabs.ListContainer><Tabs.List aria-label="Media"><Tabs.Tab id="a">Photos<Tabs.Indicator /></Tabs.Tab><Tabs.Tab id="b">Music<Tabs.Indicator /></Tabs.Tab></Tabs.List></Tabs.ListContainer><Tabs.Panel id="a">P</Tabs.Panel><Tabs.Panel id="b">M</Tabs.Panel></Tabs>`)}
${slot("accordion", `<Accordion><Accordion.Item id="a"><Accordion.Heading><Accordion.Trigger>Shipping<Accordion.Indicator /></Accordion.Trigger></Accordion.Heading><Accordion.Panel><Accordion.Body>Body</Accordion.Body></Accordion.Panel></Accordion.Item></Accordion>`)}
${slot("pagination", `<Pagination><Pagination.Content><Pagination.Item><Pagination.Link isActive>1</Pagination.Link></Pagination.Item><Pagination.Item><Pagination.Link>2</Pagination.Link></Pagination.Item></Pagination.Content></Pagination>`)}
${slot("progress", `<ProgressBar value={40}><Label>Loading</Label><ProgressBar.Output /><ProgressBar.Track><ProgressBar.Fill /></ProgressBar.Track></ProgressBar>`)}
${slot("avatar", `<Avatar><Avatar.Fallback>AL</Avatar.Fallback></Avatar>`)}
${slot("badge", `<Badge.Anchor><Avatar><Avatar.Fallback>AL</Avatar.Fallback></Avatar><Badge>5</Badge></Badge.Anchor>`)}
${slot("chip", `<Chip>Beta</Chip>`)}
${slot("card", `<Card><Card.Content>Card body</Card.Content></Card>`)}
${slot("alert", `<Alert><Alert.Indicator /><Alert.Content><Alert.Title>Saved</Alert.Title><Alert.Description>All changes are stored.</Alert.Description></Alert.Content></Alert>`)}
${slot("table", `<Table><Table.ScrollContainer><Table.Content aria-label="People"><Table.Header><Table.Column isRowHeader>Name</Table.Column><Table.Column>Role</Table.Column></Table.Header><Table.Body><Table.Row><Table.Cell>Ada</Table.Cell><Table.Cell>Admin</Table.Cell></Table.Row></Table.Body></Table.Content></Table.ScrollContainer></Table>`)}
${slot("breadcrumbs", `<Breadcrumbs><Breadcrumbs.Item href="#h">Home</Breadcrumbs.Item><Breadcrumbs.Item>Docs</Breadcrumbs.Item></Breadcrumbs>`)}
${slot("link", `<Link href="#l">Read more</Link>`)}
</>);`,
};

const measure = (selectors) =>
  [...document.querySelectorAll("[data-m]")].map((box) => {
    const name = box.dataset.m;
    const el = box.querySelector(selectors[name]);
    if (!el) return { name, state: box.dataset.s, missing: true };
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      name,
      state: box.dataset.s,
      width: Math.round(r.width),
      height: Math.round(r.height),
      radius: Math.min(parseFloat(cs.borderTopLeftRadius) || 0, Math.round(r.height / 2)),
      padding: `${cs.paddingTop} ${cs.paddingInlineStart}`,
      font: `${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight}`,
      background: cs.backgroundColor,
      color: cs.color,
      border: cs.borderTopWidth,
      opacity: +[el, ...parents(el, box)]
        .reduce((o, e) => o * getComputedStyle(e).opacity, 1)
        .toFixed(2),
    };
    function parents(from, stop) {
      const list = [];
      for (let e = from.parentElement; e && e !== stop; e = e.parentElement) list.push(e);
      return list;
    }
  });

// Every element's visible styles, so a state shows up wherever it is drawn.
const snapshot = (index) =>
  [...document.querySelectorAll("[data-m]")][index]
    .querySelectorAll("*")
    .values()
    .map((el) => {
      const cs = getComputedStyle(el);
      const ring = cs.outlineStyle === "none" || el.getBoundingClientRect().width < 4;
      return {
        outline: ring ? "none" : `${cs.outlineWidth} offset ${cs.outlineOffset} ${cs.outlineColor}`,
        shadow: cs.boxShadow,
        background: cs.backgroundColor,
        color: cs.color,
        border: cs.borderTopColor,
        opacity: cs.opacity,
        decoration: cs.textDecorationLine,
      };
    })
    .toArray();
const changes = (before, after) => {
  const out = {};
  after.forEach((style, i) => {
    for (const [key, value] of Object.entries(style))
      if (before[i] && before[i][key] !== value) out[key] ??= value;
  });
  return out;
};

const browser = await chromium.launch();
mkdirSync("research/design", { recursive: true });
const results = {};
try {
  // Both bundles share one entry folder, so build them in turn.
  const bundles = {};
  for (const [lib, scene] of Object.entries(scenes))
    bundles[lib] = await bundleEntry(
      `import React from "react";
${scene}
import { createRoot } from "react-dom/client";
const root = document.createElement("div");
root.id = "root";
document.body.append(root);
createRoot(root).render(scene);`,
      lib === "heroui",
    );
  await Promise.all(
    Object.entries(bundles).map(async ([lib, { js, css }], column) => {
      const page = await browser.newPage({
        viewport: { width: 1280, height: 900 },
        reducedMotion: "reduce",
      });
      page.on("pageerror", (e) => console.error(lib, e.message.slice(0, 300)));
      await page.setContent(
        `<!doctype html><html><head><style>${css}</style><style>
*, ::before, ::after { transition: none !important; animation: none !important; }
body { margin: 0; background: #fff; font-family: system-ui; }
.dark body { background: #000; }
#root { columns: 3; column-gap: 40px; padding: 24px; }
[data-m] { break-inside: avoid; padding: 10px; }
</style></head><body></body></html>`,
      );
      await page.addScriptTag({ content: js });
      await page.waitForSelector("[data-m=link] a");
      const selectors = Object.fromEntries(
        Object.entries(PARTS).map(([name, parts]) => [name, parts[column]]),
      );
      const rows = await page.evaluate(measure, selectors);
      const lost = rows.filter((r) => r.missing).map((r) => r.name);
      if (lost.length) throw Error(`${lib}: nothing to measure for ${lost.join(", ")}`);
      await page.screenshot({ path: `research/design/${lib}-light.png`, fullPage: true });

      const before = await Promise.all(rows.map((_, i) => page.evaluate(snapshot, i)));
      for (const [i, row] of rows.entries()) {
        if (row.state !== "default") continue;
        const target = page.locator("[data-m]").nth(i).locator(selectors[row.name]).first();
        await target.hover({ force: true });
        row.hover = changes(before[i], await page.evaluate(snapshot, i));
      }
      await page.mouse.move(1279, 899);
      // Tab through the page once; the ring belongs to the slot that has focus.
      for (let n = 0; n < 60; n++) {
        await page.keyboard.press("Tab");
        const i = await page.evaluate(() =>
          [...document.querySelectorAll("[data-m]")].findIndex((box) =>
            box.contains(document.activeElement),
          ),
        );
        if (i < 0) break;
        rows[i].focus ??= changes(before[i], await page.evaluate(snapshot, i));
      }
      await page.evaluate(() => {
        document.activeElement?.blur();
        document.documentElement.className = "dark";
        document.documentElement.dataset.theme = "dark";
      });
      await page.screenshot({ path: `research/design/${lib}-dark.png`, fullPage: true });
      results[lib] = rows;
    }),
  );
} finally {
  await browser.close();
  cleanEntries();
}
writeFileSync(
  "research/design-compare.json",
  JSON.stringify({ sabled: results.sabled, heroui: results.heroui }, null, 2) + "\n",
);
for (const [i, a] of results.sabled.entries()) {
  const b = results.heroui[i];
  console.log(
    `${a.name} ${a.state}: h ${a.height}/${b.height} r ${a.radius}/${b.radius} font ${a.font} | ${b.font} pad ${a.padding} | ${b.padding} op ${a.opacity}/${b.opacity}`,
  );
  for (const state of ["hover", "focus"])
    if (a[state] || b[state])
      console.log(`   ${state}: ${JSON.stringify(a[state])} | ${JSON.stringify(b[state])}`);
}
