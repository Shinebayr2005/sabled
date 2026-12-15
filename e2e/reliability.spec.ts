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

test("rejects duplicate submissions and retains the draft across 422, 500 and connection loss", async ({
  page,
}) => {
  const input = page.getByRole("textbox", { name: "Order ID" });
  await input.fill("B24");
  const writes: string[] = [];
  const keys: string[] = [];
  let release!: () => void;
  const first = new Promise<void>((r) => {
    release = r;
  });
  await page.route("**/__qa/save", async (route) => {
    writes.push(route.request().postDataJSON().id);
    keys.push(route.request().headers()["idempotency-key"]);
    if (writes.length === 1) await first;
    if (writes.length === 3) return route.abort("connectionreset");
    await route.fulfill({ status: writes.length === 1 ? 422 : writes.length === 2 ? 500 : 200 });
  });
  const send = page.getByRole("button", { name: "Send" });
  await send.click();
  await expect.poll(() => writes.length).toBe(1);
  await input.press("Enter");
  await page.locator("form").evaluate((form) => {
    form.requestSubmit();
    form.requestSubmit();
  });
  await expect(page.locator("form")).toHaveAttribute("aria-busy", "true");
  expect(writes).toHaveLength(1);
  release();
  await expect(page.getByText("Check order ID")).toBeVisible();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("B24");
  await input.fill("B25");
  for (const count of [2, 3]) {
    await send.click();
    await expect.poll(() => writes.length).toBe(count);
    await expect(page.getByText("Try again")).toBeVisible();
    await expect(input).toHaveValue("B25");
    await expect(page.getByText("Saved")).toHaveCount(0);
  }
  await send.click();
  await expect(page.getByText("Saved")).toBeVisible();
  expect(writes).toEqual(["B24", "B25", "B25", "B25"]);
  expect(keys[0]).toBeTruthy();
  expect(keys[1]).not.toBe(keys[0]);
  expect(keys.slice(1)).toEqual([keys[1], keys[1], keys[1]]);
});

test("reconciles a lost acknowledgement before retrying a committed order", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Order ID" });
  const send = page.getByRole("button", { name: "Send" });
  const writes: string[] = [];
  let checks = 0;
  await page.route("**/__qa/save", (r) => {
    writes.push(r.request().headers()["idempotency-key"]);
    return r.abort("connectionreset");
  });
  await page.route("**/__qa/status/*", (r) => {
    expect(r.request().url().split("/").at(-1)).toBe(writes[0]);
    return r.fulfill({ json: { state: ++checks === 1 ? "pending" : "saved" } });
  });
  await input.fill("A1");
  for (let n = 0; n < 2; n++) {
    await send.click();
    await expect.poll(() => checks).toBe(n);
    await expect(page.getByRole("alert").filter({ hasText: "Try again" })).toBeVisible();
    await expect(page.getByText("Saved", { exact: true })).toHaveCount(0);
  }
  await send.click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  expect(writes).toHaveLength(1);
  await input.fill("A2");
  await expect(page.getByText("Saved", { exact: true })).toHaveCount(0);
});

test("aborts old page fetches, remounts and retries only the latest query", async ({ page }) => {
  const search = page.getByRole("textbox", { name: "Search" });
  let old!: () => void;
  const hold = new Promise<void>((r) => {
    old = r;
  });
  let attempts = 0;
  await page.route("**/__qa/orders?*", async (r) => {
    const q = new URL(r.request().url()).searchParams.get("search");
    if (q === "old") await hold;
    if (q === "new" && ++attempts === 1) return r.fulfill({ status: 500 });
    return r.fulfill({ json: { rows: [{ id: q || "B24" }], total: 1 } });
  });
  const request = page.waitForRequest("**/orders?search=old");
  const aborted = page.waitForEvent("requestfailed", (r) => r.url().endsWith("search=old"));
  await search.fill("old");
  await request;
  await search.fill("new");
  await aborted;
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByRole("cell", { name: "new" })).toBeVisible();
  old();
  await expect(page.getByRole("cell", { name: "old" })).toHaveCount(0);
  const toggle = page.getByRole("button", { name: "Toggle orders" });
  await toggle.click();
  await toggle.click();
  await expect(page.getByRole("cell", { name: "B24" })).toBeVisible();
  expect(attempts).toBe(2);
});

test("100 dialog and Select cycles release portals, listeners and scroll locks", async ({
  page,
  browserName,
}, testInfo) => {
  test.skip(browserName !== "chromium", "Uses Chromium heap metrics");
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
