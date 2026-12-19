import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce" });
test.beforeEach(async ({ page }) => {
  await page.route("**/__qa/status/*", (r) => r.fulfill({ json: { state: "missing" } }));
  await page.route("**/__qa/orders?*", (r) =>
    r.fulfill({ json: { rows: [{ id: "B24" }], total: 1 } }),
  );
  await page.goto("/plain.html?reliability");
  await expect(page.getByRole("cell", { name: "B24" })).toBeVisible();
});

// Chromium only (see playwright.config.ts): reads heap metrics over CDP
test("100 dialog and Select cycles release portals, listeners and scroll locks", async ({
  page,
}, testInfo) => {
  test.setTimeout(120000);
  const client = await page.context().newCDPSession(page);
  const trigger = page.getByRole("button", { name: "Details" });
  const dialog = page.getByRole("dialog");
  const select = dialog.getByRole("combobox");
  const baseline = await page.evaluate(() => document.body.style.overflow);
  async function sample() {
    await client.send("HeapProfiler.collectGarbage");
    const { usedSize } = await client.send("Runtime.getHeapUsage");
    const { nodes, jsEventListeners } = await client.send("Memory.getDOMCounters");
    return { usedSize, nodes, jsEventListeners, live: await page.locator("*").count() };
  }
  const stats = [];
  for (let n = 1; n <= 110; n++) {
    await trigger.press("Enter");
    await select.press("Enter");
    await expect(page.getByRole("listbox")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator('[role="dialog"],[role="listbox"]')).toHaveCount(0);
    await expect(trigger).toBeFocused();
    if (n % 25 === 10) {
      expect(await page.evaluate(() => document.body.style.overflow)).toBe(baseline);
      stats.push(await sample());
    }
  }
  await testInfo.attach("heap", { body: JSON.stringify(stats), contentType: "application/json" });
  console.log("100 cycles", stats);
  const start = stats[0],
    end = stats[stats.length - 1];
  expect(end.live).toBe(start.live);
  expect(end.jsEventListeners - start.jsEventListeners).toBeLessThan(50);
  expect(end.usedSize - start.usedSize).toBeLessThan(4 * 1024 * 1024);
});
