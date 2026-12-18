// PostCSS plugin run last on every sabled stylesheet. It moves sabled's cascade
// layers under the host's `components` layer, so the host app's own utilities
// win over sabled's whatever order the sheets reach the page in.
//
// Without it, sabled's `.hidden { display: none }` and an app's
// `.lg\:flex { display: flex }` share Tailwind's `utilities` layer at equal
// specificity, and the sheet loaded last wins. A bundler links a lazily loaded
// component's sheet after the app's CSS, so `hidden lg:flex` in the app stayed
// hidden.
//
//   @layer theme, base, components, utilities;      (the order Tailwind uses)
//   @layer components.theme, components.base, ...   (sabled's own layers)
//   @layer components { ...unlayered rules... }
//
// The order statement comes first in every sheet, so the four layers keep
// Tailwind's order even when a sabled sheet is the first CSS on the page.
// Inside `components`, rules that were unlayered still beat sabled's nested
// layers, as they did before. Sabled stays above the app's `base` (preflight)
// and below the app's `utilities`. Unlayered app CSS still wins over all of it.
import postcss from "postcss";

const ORDER = "theme, base, components, utilities";
const PARENT = "components";
// At-rules that must stay at the top level of a sheet.
const TOP = new Set(["charset", "import", "namespace", "property", "font-face", "keyframes"]);

const hostLayer = () => ({
  postcssPlugin: "sabled-host-layer",
  OnceExit(root) {
    const loose = [];
    root.each((node) => {
      if (node.type === "atrule" && node.name === "layer") {
        node.params = node.params
          .split(",")
          .map((name) => `${PARENT}.${name.trim()}`)
          .join(", ");
      } else if (node.type === "rule" || (node.type === "atrule" && !TOP.has(node.name))) {
        loose.push(node);
      }
    });
    if (loose.length) {
      const wrap = postcss.atRule({ name: "layer", params: PARENT });
      loose[0].before(wrap);
      for (const node of loose) wrap.append(node);
    }
    root.prepend(postcss.atRule({ name: "layer", params: ORDER }));
  },
});
hostLayer.postcss = true;

export default hostLayer;
