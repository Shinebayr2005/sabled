import { expect, test, type Locator, type Page } from "@playwright/test";
import { KEYBOARD, type KeyCheck } from "../apps/docs/src/keyboard";
import { openDocs, settled } from "./helpers";

// Every row of the keyboard table the docs show is pressed here, on that page.

const POPUP = {
  listbox: "listbox",
  menu: "menu",
  dialog: "dialog",
  tooltip: "tooltip",
  tree: "tree",
  grid: "grid",
} as const;

/** State a check compares before and after the keys. */
async function snapshot(page: Page, target: Locator) {
  return target.evaluate((el) => {
    const focused = document.activeElement;
    const group = el.closest('[role="radiogroup"], [role="tablist"]') ?? document;
    const radios = [...group.querySelectorAll('[role="radio"], input[type="radio"]')];
    const tabs = [...group.querySelectorAll('[role="tab"]')];
    return {
      focusedId: focused ? [...document.querySelectorAll("*")].indexOf(focused) : -1,
      checked: el.getAttribute("aria-checked") ?? String((el as HTMLInputElement).checked),
      pressed: el.getAttribute("aria-pressed"),
      expanded: el.getAttribute("aria-expanded"),
      value: Number(el.getAttribute("aria-valuenow")),
      min: Number(el.getAttribute("aria-valuemin")),
      max: Number(el.getAttribute("aria-valuemax")),
      active: el.getAttribute("aria-activedescendant"),
      radio: radios.findIndex(
        (r) => r.getAttribute("aria-checked") === "true" || (r as HTMLInputElement).checked,
      ),
      tab: tabs.findIndex((t) => t.getAttribute("aria-selected") === "true"),
    };
  });
}

async function verify(
  page: Page,
  target: Locator,
  check: KeyCheck,
  before: Awaited<ReturnType<typeof snapshot>>,
) {
  if ("popup" in check) {
    const popup = page.getByRole(POPUP[check.popup]);
    if (check.open) await expect(popup.first()).toBeVisible();
    else await expect(popup).toHaveCount(0);
    return;
  }
  if ("focus" in check) {
    if (check.focus === "returns") await expect(target).toBeFocused();
    else if (check.focus === "inside")
      await expect
        .poll(() =>
          page.evaluate(
            (sel) => !!document.activeElement?.closest(sel),
            Object.values(POPUP)
              .map((r) => `[role="${r}"]`)
              .join(", "),
          ),
        )
        .toBe(true);
    else
      // a different element has focus; read from the page, as the target may be gone
      // (Editable swaps a field in at the same place)
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              !!document.activeElement && !document.activeElement.hasAttribute("data-kb-before"),
          ),
        )
        .toBe(true);
    return;
  }
  // the rest settle on the next frame or two; poll until they do
  if ("checked" in check) {
    if (check.checked === "toggles")
      await expect
        .poll(async () => (await snapshot(page, target)).checked)
        .not.toBe(before.checked);
    else {
      // another option in the group is now checked, and it has focus
      await expect.poll(async () => (await snapshot(page, target)).radio).not.toBe(before.radio);
      await expect(page.locator('[role="radio"]:focus, input[type="radio"]:focus')).toBeChecked();
    }
  } else if ("pressed" in check) {
    await expect.poll(async () => (await snapshot(page, target)).pressed).not.toBe(before.pressed);
  } else if ("expanded" in check) {
    await expect
      .poll(async () => (await snapshot(page, target)).expanded)
      .not.toBe(before.expanded);
  } else if ("value" in check) {
    const now = () => snapshot(page, target).then((s) => s.value);
    if (check.value === "up") await expect.poll(now).toBeGreaterThan(before.value);
    if (check.value === "down") await expect.poll(now).toBeLessThan(before.value);
    if (check.value === "min") await expect.poll(now).toBe(before.min);
    if (check.value === "max") await expect.poll(now).toBe(before.max);
  } else if ("selected" in check) {
    await expect.poll(async () => (await snapshot(page, target)).tab).not.toBe(before.tab);
    await expect(page.locator('[role="tab"][aria-selected="true"]:focus')).toHaveCount(1);
  } else if ("active" in check) {
    await expect.poll(async () => (await snapshot(page, target)).active).not.toBe(before.active);
  }
}

for (const [id, map] of Object.entries(KEYBOARD)) {
  test.describe(`${id} keyboard map`, () => {
    test("the docs page shows the table", async ({ page }) => {
      await openDocs(page, id);
      const table = page.getByRole("table", { name: "Keyboard" });
      await expect(table.getByRole("row")).toHaveCount(map.rows.length + 1);
    });

    map.rows.forEach((row, i) => {
      test(`row ${i + 1}: ${row.keys.join(" ")} ${row.en}`, async ({ page }) => {
        await openDocs(page, id);
        const { role, name } = map.target;
        // pin the element: a toggle may rename itself (Open menu → Close menu)
        await page
          .locator("main")
          .getByRole(role, name ? { name } : {})
          .first()
          .evaluate((el) => el.setAttribute("data-kb-target", ""));
        const target = page.locator("[data-kb-target]");
        await target.focus();
        for (const key of row.setup ?? []) await page.keyboard.press(key);
        if (row.setup?.length) {
          // a row that checks a popup closes must start with it open (a tooltip
          // opens after its delay, a timer the animation wait cannot see)
          for (const check of row.check)
            if ("popup" in check && !check.open)
              await expect(page.getByRole(POPUP[check.popup]).first()).toBeVisible();
          await settled(page);
        }
        // tabs and radios start from the chosen one in the first group, so arrow from there
        const group = page.locator('main [role="tablist"], main [role="radiogroup"]').first();
        const chosen = group.locator(
          '[role="tab"][aria-selected="true"], [role="radio"][aria-checked="true"], input[type="radio"]:checked',
        );
        const grouped = role === "tab" || role === "radio";
        if (grouped) await chosen.first().focus();
        const before = await snapshot(page, grouped ? chosen.first() : target);
        await page.evaluate(() => document.activeElement?.setAttribute("data-kb-before", ""));
        for (const key of row.keys) await page.keyboard.press(key);
        const subject = grouped ? group.getByRole(role).first() : target;
        for (const check of row.check) await verify(page, subject, check, before);
      });
    });
  });
}
