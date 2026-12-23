// PostCSS plugin run after Tailwind on every sabled stylesheet. It removes
// fallbacks that only matter for browsers without color-mix(): sabled's
// tokens are built on color-mix() (and CSS variables), so those browsers are
// not supported anyway. This roughly halves the size of the component CSS.
//
// 1. `@supports (color: color-mix(...)) { .x { prop: modern } }` is unwrapped,
//    and the static fallback `prop` before it is dropped.
// 2. Inside a rule, a property declared twice keeps only its last value
//    (Lightning CSS/Tailwind emit `prop: static; prop: color-mix(...)`).
// 3. `var(--color-*, fallback)` loses its fallback: base.css always defines
//    every colour token. (--radius-* and --sb-* keep theirs: only setTheme or
//    the host app set them, so the fallback is the default value.)
// 4. Tailwind's license banner is kept once, in base.css, not repeated in
//    every component stylesheet.
// 5. Tailwind's `@layer properties` block (defaults for --tw-* variables in
//    browsers without @property, e.g. Firefox < 128) is dropped; the
//    @property rules themselves stay.

// 6. Tokens that `.light` repeats from `:root` share one rule. Both blocks stay
//    in tokens.css, because a `.light` subtree inside a dark page has to
//    declare them again.

const TOKEN_VAR = /var\(\s*(--color-[\w-]+)\s*,/g;

/** Strip the fallback of var(--token, ...) keeping parentheses balanced. */
function stripTokenFallbacks(value) {
  if (!value.includes("var(")) return value;
  let out = "";
  let last = 0;
  TOKEN_VAR.lastIndex = 0;
  let m;
  while ((m = TOKEN_VAR.exec(value))) {
    // find the ")" that closes this var(
    let depth = 1;
    let i = TOKEN_VAR.lastIndex;
    for (; i < value.length && depth > 0; i++) {
      if (value[i] === "(") depth++;
      else if (value[i] === ")") depth--;
    }
    out += value.slice(last, m.index) + `var(${m[1]})`;
    last = i;
    TOKEN_VAR.lastIndex = i;
  }
  return out + value.slice(last);
}

const isColorMixSupports = (atRule) =>
  atRule.name === "supports" && /color-mix/.test(atRule.params) && !/not/.test(atRule.params);

const slim = () => ({
  postcssPlugin: "sabled-slim",
  OnceExit(root) {
    // 4. one license banner (base.css) instead of one per component
    const file = root.source?.input?.file ?? "";
    if (!file.split("\\").join("/").endsWith("/styles/base.css")) {
      root.walkComments((c) => {
        if (c.text.startsWith("! tailwindcss")) c.remove();
      });
    }

    // 5. drop the @property fallback layer (and its empty statement)
    root.walkAtRules("layer", (atRule) => {
      if (atRule.params.trim() === "properties") atRule.remove();
    });

    // 1. unwrap color-mix @supports blocks
    root.walkAtRules("supports", (atRule) => {
      if (!isColorMixSupports(atRule)) return;
      atRule.each((node) => {
        if (node.type !== "rule") return;
        // drop the same props from the fallback rule(s) with this selector
        atRule.parent?.each((sibling) => {
          if (sibling.type === "rule" && sibling.selector === node.selector && sibling !== node) {
            node.walkDecls((d) => {
              sibling.walkDecls(d.prop, (fallback) => fallback.remove());
            });
            if (!sibling.nodes.length) sibling.remove();
          }
        });
      });
      atRule.replaceWith(atRule.nodes);
    });

    root.walkRules((rule) => {
      // 2. keep only the last declaration of each property
      const seen = new Map();
      rule.each((node) => {
        if (node.type !== "decl") return;
        const prev = seen.get(node.prop);
        if (prev) prev.remove();
        seen.set(node.prop, node);
      });
      // 3. drop fallbacks of sabled tokens
      rule.walkDecls((d) => {
        // Flatten only the repeated Sabled spacing product. Keep both variables
        // on the consuming element so nested density overrides still apply.
        d.value = d.value.replace(
          /calc\(calc\(var\(--sb-spacing,\s*0?\.25rem\)\s*\*\s*var\(--sb-density,\s*1\)\)\s*\*\s*(-?[\d.]+)\)/g,
          "calc(var(--sb-spacing,.25rem)*var(--sb-density,1)*$1)",
        );
        d.value = stripTokenFallbacks(d.value).replace(
          /calc\(0?\.25rem\s*\*\s*(-?\d+(?:\.\d+)?)\)/g,
          (_, factor) => Number(factor) / 4 + "rem",
        );
      });
    });

    // 6. write the light tokens once: `.light` repeats every one of :root's
    root.walkRules((light) => {
      if (!light.selectors.includes(".light")) return;
      const base = light.parent?.nodes.find(
        (node) => node.type === "rule" && node.selectors.includes(":root"),
      );
      if (!base || light.parent.index(base) + 1 !== light.parent.index(light)) return;
      const shared = base.clone({
        selectors: [...base.selectors, ...light.selectors],
        nodes: [],
      });
      light.each((decl) => {
        const twin = base.nodes.find((d) => d.prop === decl.prop && d.value === decl.value);
        if (!twin) return;
        twin.remove();
        shared.append(decl);
      });
      if (shared.nodes.length) base.after(shared);
      if (!light.nodes.length) light.remove();
    });
  },
});
slim.postcss = true;

export default slim;
