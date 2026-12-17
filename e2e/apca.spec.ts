import { expect, test } from "@playwright/test";
import { apcaMisses } from "./apca";
import { openDocs } from "./helpers";
import { PAGES } from "./pages";

// APCA (the contrast model drafted for WCAG 3) on every component page, in both
// themes. axe checks WCAG 2 ratios; APCA also weighs size, weight and polarity,
// so light text on dark surfaces and thin small text are judged as people read them.
for (const theme of ["light", "dark"] as const) {
  test.describe(`APCA ${theme}`, () => {
    for (const hash of PAGES) {
      test(`${hash}: sabled text meets its APCA minimum`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await openDocs(page, hash, theme);
        const misses = await apcaMisses(page, "main .preview-canvas");
        const report = misses.map(
          (m) =>
            `Lc ${m.lc} < ${m.min}  "${m.text}"  ${m.where}  ${m.size}px/${m.weight}  ${m.fg} on ${m.bg}`,
        );
        expect(report).toEqual([]);
      });
    }
  });
}
