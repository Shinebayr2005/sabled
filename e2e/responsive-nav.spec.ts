import { expect, test } from "@playwright/test";
test.use({ hasTouch: true });
test("AppShell moves four items to the bottom and keeps the overflow selection", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 950 });
  await page.goto("/components/app-shell");
  const canvas = page.locator("main .preview-canvas").first();
  const bar = canvas.locator(".sb-shell-nav");
  await expect(canvas.locator("aside")).toBeVisible();
  await expect(bar).toBeHidden();
  await page.getByRole("switch", { name: "320 px" }).press("Space");
  await expect(bar).toBeVisible();
  await expect(canvas.locator("aside")).toBeHidden();
  await page.setViewportSize({ width: 320, height: 760 });
  await expect(bar.getByRole("button")).toHaveCount(5);
  const more = bar.getByRole("button", { name: "More" });
  const panel = bar.locator(".sb-float");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await more.tap();
  await expect(panel).toHaveCSS("animation-name", "sb-float-in");
  await expect(bar.getByText("Settings")).toBeVisible();
  await more.press("Escape");
  await expect(more).toBeFocused();
  await expect(panel).toHaveCSS("animation-name", "sb-float-out");
  await expect(panel).toBeHidden();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await more.tap();
  await expect(panel).toHaveCSS("animation-name", "none");
  await bar.getByText("Settings").tap();
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await expect(canvas.locator(".sb-app-shell-body strong")).toHaveText("Settings");
  await page.setViewportSize({ width: 1920, height: 950 });
  await page.getByRole("switch", { name: "320 px" }).press("Space");
  await expect(canvas.locator("aside")).toBeVisible();
  await expect(bar).toBeHidden();
});
test("Menubar switches open menus on touch and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/components/menubar");
  const bar = page.getByRole("menubar").first();
  await bar.getByText("File").tap();
  await expect(page.getByRole("menuitem", { name: /New file/ })).toBeVisible();
  await bar.getByText("Edit").tap();
  await expect(page.getByRole("menuitem", { name: /Undo/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(bar.getByText("Edit")).toBeFocused();
});
for (const id of ["table", "data-table"])
  test(id + " keeps a desktop grid at desktop and tablet widths", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/components/" + id);
    const canvas = page.locator("main .preview-canvas").first();
    if (id === "table")
      await page.getByRole("button", { name: "single", exact: true }).first().click();
    const row = canvas.locator("tbody tr").first();
    for (const width of [1920, 1280, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(row).toHaveCSS("display", "table-row");
      await expect(canvas.locator("table")).toHaveCSS("display", "table");
      await expect
        .poll(() =>
          canvas
            .locator("table")
            .evaluate((el) => el.parentElement!.scrollWidth - el.parentElement!.clientWidth),
        )
        .toBeLessThanOrEqual(1);
    }
  });
for (const id of ["table", "data-table"])
  test(id + " scrolls within its own region on narrow screens", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.goto("/components/" + id);
    await page.getByRole("switch", { name: "320 px" }).press("Space");
    const canvas = page.locator("main .preview-canvas").first();
    const region = canvas.locator('[role="region"]:has(> table.sb-table)');
    for (const width of [1920, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await expect(region).toHaveAttribute("tabindex", "0");
      await expect(region.locator("tbody tr").first()).toHaveCSS("display", "table-row");
      await region.evaluate((el) => (el.scrollLeft = 0));
      await region.press("ArrowRight");
      await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
      expect(await canvas.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    }
  });
test("sidebar and navbar navigation remain reachable", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.goto("/components/sidebar");
  await expect(page.locator("main .preview-canvas aside").first()).toBeVisible();
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/components/navbar");
  const header = page.locator("main .preview-canvas header").first();
  await header.locator("button[aria-controls]").tap();
  await expect(header.getByRole("link", { name: "Product" })).toBeVisible();
});

test("compact calendar shows full event titles for the selected day", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/components/event-calendar");
  const canvas = page.locator("main .preview-canvas").first();
  const grid = canvas.getByRole("grid");
  const tweet = canvas.getByRole("button", { name: "Tweet", exact: true });
  await tweet.tap();
  await expect(canvas.getByText("Last action: event: Tweet")).toBeVisible();
  expect(await grid.evaluate((el) => el.clientHeight)).toBeLessThan(380);
  await grid.getByText("4", { exact: true }).first().tap();
  await expect(canvas.getByRole("button", { name: "Design review" })).toBeVisible();
  await expect(tweet).toBeHidden();
});

test("Transfer stacks by container width and preserves selection on resize", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto("/components/transfer");
  const root = page.locator("main .preview-canvas .sb-transfer").first();
  const panes = root.locator(":scope > section");
  const stacked = () =>
    panes.evaluateAll(
      ([a, b]) => b.getBoundingClientRect().top >= a.getBoundingClientRect().bottom,
    );
  await expect(panes).toHaveCount(2);
  expect(await stacked()).toBe(false);
  await page.getByRole("switch", { name: "320 px" }).press("Space");
  await expect.poll(stacked).toBe(true);
  await panes.first().getByText("Deploy").tap();
  await root.getByRole("button", { name: "Move 1 to Granted" }).tap();
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(panes.last().getByText("Deploy")).toBeVisible();
  expect(await stacked()).toBe(true);
  await panes.last().getByText("Deploy").tap();
  await root.getByRole("button", { name: "Move 1 to Available" }).tap();
  await expect(panes.first().getByText("Deploy")).toBeVisible();
  expect(await root.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});

test("mobile Sidebar slides in and out before removal", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.install();
  await page.goto("/components/sidebar");
  const toggle = page.locator("main .demo-sidebar-toggle").first();
  const drawer = page.getByRole("dialog");
  await page.evaluate(() => {
    document.addEventListener("transitionstart", (event) => {
      const el = event.target;
      if (
        el instanceof HTMLElement &&
        el.matches('[role="dialog"]') &&
        ["translate", "transform"].includes(event.propertyName)
      ) {
        const root = document.documentElement;
        root.dataset.slides = String(Number(root.dataset.slides || 0) + 1);
      }
    });
  });
  await toggle.tap();
  await expect(page.locator("html")).toHaveAttribute("data-slides", "1");
  await expect.poll(() => drawer.evaluate((el) => el.getBoundingClientRect().left)).toBe(0);
  // Timers stand still while it leaves: a slow machine may draw no frame before
  // the drawer's exit time is up, and then there is no slide to see.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).toHaveAttribute("data-slides", "2");
  await expect(drawer).toHaveCount(1);
  await page.clock.runFor(300);
  await expect(drawer).toHaveCount(0);
  await expect(toggle).toBeFocused();
});

test("Steps follows the vertical switch in both directions", async ({ page }) => {
  await page.goto("/components/steps");
  const toggle = page.getByRole("switch", { name: "vertical", exact: true }).first();
  const list = page.locator("main .preview-canvas ol").first();
  for (const width of [1920, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(list).toHaveCSS("flex-direction", "row");
    await toggle.press("Space");
    await expect(list).toHaveCSS("flex-direction", "column");
    await toggle.press("Space");
    await expect(list).toHaveCSS("flex-direction", "row");
    expect(await list.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  }
});

test("Toolbar separators stay perpendicular to the controls", async ({ page }) => {
  await page.goto("/components/toolbar");
  await page.getByRole("switch", { name: "320 px" }).press("Space");
  const toggle = page.getByRole("switch", { name: "vertical", exact: true });
  const lines = page
    .getByRole("toolbar", { name: "Text formatting" })
    .first()
    .getByRole("separator");
  await expect(lines).toHaveCount(2);
  for (const vertical of [false, true, false]) {
    if ((await toggle.isChecked()) !== vertical) await toggle.press("Space");
    for (const line of await lines.all()) {
      await expect(line).toHaveAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
      const box = await line.boundingBox();
      expect(vertical ? box!.width : box!.height).toBeGreaterThan(1);
      expect(vertical ? box!.height : box!.width).toBe(1);
    }
  }
});
