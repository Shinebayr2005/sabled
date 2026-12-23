import { expect, test } from "@playwright/test";
import { openDocs } from "./helpers";
import { PAGES } from "./pages";

// WCAG 2.4.7: whatever the keyboard reaches has to look focused. Every
// focusable element in every live example is focused in turn, and something on
// it, inside it or on the box around it must change. Classes are not proof:
// `outline-none focus-visible:outline-2` draws nothing in Tailwind 4, because
// outline-none also sets the style that outline-2 reads.
const REST =
  "card confirm data-table drawer-form filter-bar form-builder kanban message modal saved-views scheduler spinner textarea tooltip";
for (const id of [...PAGES, ...REST.split(" ")])
  test(`${id}: every control shows keyboard focus`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openDocs(page, id);
    await page.addStyleTag({
      content:
        "*, ::before, ::after { transition: none !important; animation: none !important; caret-color: transparent !important }",
    });
    // focus() counts as keyboard focus only after a key press
    await page.keyboard.press("Shift");
    const unmarked = await page.evaluate(() => {
      const look = (el: Element) => {
        const parts: string[] = [];
        for (const pseudo of [undefined, "::before", "::after"]) {
          const cs = getComputedStyle(el, pseudo);
          const { width, height } = el.getBoundingClientRect();
          // an outline with style none, or on a visually hidden input, is not drawn
          const drawn = cs.outlineStyle !== "none" && Math.min(width, height) > 4;
          parts.push(
            drawn ? cs.outline : "",
            cs.boxShadow,
            cs.backgroundColor,
            cs.borderColor,
            cs.opacity,
            cs.textDecorationLine,
          );
        }
        return parts.join("|");
      };
      const around = (el: Element) => {
        const list = [el, ...[...el.querySelectorAll("*")].slice(0, 40)];
        if (el.nextElementSibling) list.push(el.nextElementSibling);
        for (let up = el.parentElement, n = 0; up && n < 3; up = up.parentElement, n++)
          list.push(up);
        return list;
      };
      const targets = [
        ...document.querySelectorAll<HTMLElement>(
          ".preview-canvas :is(a[href], button, input, select, textarea, [tabindex])",
        ),
      ].filter((el) => el.tabIndex >= 0 && !el.matches(":disabled") && el.getClientRects().length);
      const bad = new Set<string>();
      for (const el of targets) {
        (document.activeElement as HTMLElement | null)?.blur();
        const list = around(el);
        const before = list.map(look);
        el.focus({ preventScroll: true });
        if (document.activeElement !== el || !el.matches(":focus-visible")) continue;
        if (list.every((e, i) => look(e) === before[i]))
          bad.add(`${el.tagName} ${el.getAttribute("role") ?? ""} ${el.className}`.slice(0, 160));
      }
      return [...bad];
    });
    expect(unmarked).toEqual([]);
  });
