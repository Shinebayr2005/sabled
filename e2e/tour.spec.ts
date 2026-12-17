import { expect, test } from "@playwright/test";
import { openDocs } from "./helpers";

test("Tour keeps one moving card through scrolling, reversal and dismissal", async ({ page }) => {
  await openDocs(page, "tour");
  const start = page.getByRole("button", { name: "Start tour", exact: true }).first();
  await start.click();
  const card = page.locator(".sb-tour-card");
  await expect(card).toContainText("Welcome");
  await card.evaluate(async (el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const motion = await card.evaluate(async (el) => {
    const click = (label: string) =>
      Array.from(el.querySelectorAll("button"))
        .find((b) => b.textContent === label)!
        .click();
    const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    const points = [el.getBoundingClientRect()];
    for (const label of ["Next", "Back", "Next"]) {
      click(label);
      await frame();
      points.push(el.getBoundingClientRect());
    }
    const end = performance.now() + 850;
    while (performance.now() < end) {
      await frame();
      points.push(el.getBoundingClientRect());
    }
    const distances = points
      .slice(1)
      .map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
    return {
      same: el.isConnected,
      moves: distances.filter((d) => d > 1).length,
      jump: Math.max(...distances),
    };
  });
  expect(motion.same).toBe(true);
  expect(motion.moves).toBeGreaterThan(3);
  expect(motion.jump).toBeLessThan(110);
  await expect
    .poll(() =>
      card.evaluate((el) =>
        Math.abs(
          el.getBoundingClientRect().top -
            document.querySelector("#tour-search")!.getBoundingClientRect().bottom -
            16,
        ),
      ),
    )
    .toBeLessThan(1);
  await card.getByText("Next", { exact: true }).click();
  await expect(card).toHaveAttribute("data-side", "top");
  await page.keyboard.press("Escape");
  await expect(card).toHaveCSS("pointer-events", "none");
  await start.click();
  await expect(card).toContainText("Create");
  await expect(card.locator(":focus")).toHaveCount(1);
});

test.describe("Touch", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  test("Tour moves immediately with reduced motion", async ({ page }) => {
    await openDocs(page, "tour");
    await page.getByRole("button", { name: "Start tour", exact: true }).first().tap();
    const card = page.locator(".sb-tour-card");
    await card.getByText("Next", { exact: true }).tap();
    await expect(card).toHaveAttribute("data-side", "bottom");
    // Shared reduced-motion CSS may briefly register 0.01ms transitions.
    expect(
      await card.evaluate(
        (el) =>
          el
            .getAnimations({ subtree: true })
            .filter((a) => Number(a.effect?.getComputedTiming().endTime) > 0.01).length,
      ),
    ).toBe(0);
    await card.getByText("Back", { exact: true }).tap();
    await expect(card).toContainText("Welcome");
    await page.keyboard.press("Escape");
    await expect(card).toHaveCount(0);
  });
});
