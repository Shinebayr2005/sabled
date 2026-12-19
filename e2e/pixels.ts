import { expect, test, type Locator } from "@playwright/test";

type Options = Parameters<ReturnType<typeof expect<Locator>>["toHaveScreenshot"]>[1];

/**
 * A screenshot comparison in Chromium only. Each engine draws text a little
 * differently, so Firefox and WebKit run the same steps and checks around it
 * without comparing pixels.
 */
export const pixels = (locator: Locator, name: string, options?: Options) =>
  test.info().project.name === "chromium"
    ? expect(locator).toHaveScreenshot(name, options)
    : Promise.resolve();
