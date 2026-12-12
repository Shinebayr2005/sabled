import { test, expect, type Locator } from "@playwright/test";

async function horizontalOverflow(panel: Locator) {
  return panel.evaluate((form) => {
    const canvas = form.parentElement!.querySelector<HTMLElement>(".preview-canvas")!;
    const demo = canvas.lastElementChild!;
    return [canvas, demo, ...demo.querySelectorAll("*")]
      .filter((el) => {
        // Allow native swipe inside the carousel and keyboard-accessible table regions only.
        if (
          el.matches('[role="region"][tabindex="0"]:has(> table.sb-table)') &&
          getComputedStyle(el).overflowX === "auto"
        )
          return false;
        if (!el.clientWidth || el.matches("input,textarea,svg *,.sb-carousel-track")) return false;
        const scrollable = ["scroll", "auto"].includes(getComputedStyle(el).overflowX);
        return (el === canvas || el === demo || scrollable) && el.scrollWidth > el.clientWidth + 1;
      })
      .map((el) => el.tagName + " " + el.getAttribute("class"));
  });
}

test.use({ hasTouch: true });
test("Splitter panels fit after resizing at both limits", async ({ page }) => {
  await page.goto("/components/splitter");
  const controls = page.getByRole("form", { name: "Playground controls" });
  await controls.getByRole("switch", { name: "320 px" }).press("Space");
  const handle = page.locator("main .preview-canvas").first().getByRole("separator");
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 760 });
    for (const key of ["End", "Home"]) {
      await handle.press(key);
      await expect(handle).toHaveAttribute("aria-valuenow", key === "End" ? "80" : "20");
      expect(await horizontalOverflow(controls)).toEqual([]);
    }
  }
});

const batches = 5;
for (let batch = 0; batch < batches; batch++)
  test(`component previews fit a 320px phone and narrow desktop simulation (${batch + 1}/${batches})`, async ({
    page,
  }) => {
    test.setTimeout(180000);
    await page.goto("/components/button");
    const links = page.locator('aside a[href^="/components/"]');
    const paths = await links.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("href")!),
    );
    expect(paths.length).toBeGreaterThan(100);
    for (const path of paths.filter((_, index) => index % batches === batch)) {
      await page.setViewportSize({ width: 1440, height: 800 });
      await page
        .locator('aside a[href="' + path + '"]')
        .evaluate((el) => (el as HTMLElement).click());
      await page.waitForURL("**" + path);
      const controls = page.getByRole("form", { name: "Playground controls" }).first();
      await controls.getByRole("switch", { name: "320 px" }).press("Space");
      for (const width of [1440, 320]) {
        if (width === 320) await page.setViewportSize({ width, height: 740 });
        await page.evaluate(
          () =>
            new Promise<void>((done) =>
              requestAnimationFrame(() => requestAnimationFrame(() => done())),
            ),
        );
        expect.soft(await horizontalOverflow(controls), path + " at " + width).toEqual([]);
      }
    }
  });
