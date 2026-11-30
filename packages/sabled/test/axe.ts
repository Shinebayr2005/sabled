import axe from "axe-core";

/**
 * Runs axe-core against a rendered subtree and returns readable violations.
 * color-contrast needs real layout, which jsdom doesn't do, so it runs in the
 * Playwright suite instead (Phase 1). "region" is a page-level rule.
 */
export async function axeViolations(node: Element = document.body) {
  const results = await axe.run(node, {
    rules: {
      "color-contrast": { enabled: false },
      region: { enabled: false },
    },
  });
  return results.violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`,
  );
}
