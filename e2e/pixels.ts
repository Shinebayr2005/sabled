import { expect, test, type Locator } from "@playwright/test";

type Options = Parameters<ReturnType<typeof expect<Locator>>["toHaveScreenshot"]>[1];

/**
 * A screenshot comparison in Chromium only. Each engine draws text a little
 * differently, so Firefox and WebKit run the same steps and checks around it
 * without comparing pixels. They still wait, as a screenshot would, for the
 * element's animations to finish, so later checks see the settled state.
 */
export const pixels = async (locator: Locator, name: string, options?: Options) => {
  if (test.info().project.name === "chromium") {
    await expect(locator).toHaveScreenshot(name, options);
    return;
  }
  await locator.evaluate((el) => {
    const owner = el.closest('[role="dialog"]')?.parentElement ?? el;
    const ending = owner
      .getAnimations({ subtree: true })
      .filter((a) => a.effect?.getTiming().iterations !== Infinity);
    return Promise.all(ending.map((a) => a.finished));
  });
};
