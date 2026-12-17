import type { Page } from "@playwright/test";

/** One piece of text that reads below its APCA minimum. */
export type ApcaMiss = {
  text: string;
  where: string;
  lc: number;
  min: number;
  size: number;
  weight: number;
  fg: string;
  bg: string;
};

/**
 * Minimum APCA lightness contrast (|Lc|) for UI text, after the APCA
 * "Bronze" guidance for text that is not long body copy:
 * - Lc 60 for ordinary UI text (labels, values, captions, helper text);
 * - Lc 45 for large text (24px+, or 18px+ at weight 600+);
 * - Lc 15, APCA's non-text floor, for glyphs with no letter or digit (a "·"
 *   separator, an arrow): they decorate, they are not read.
 * Disabled controls are exempt, as in WCAG and APCA.
 */
export const APCA_MIN = { text: 60, large: 45, symbol: 15 } as const;

/**
 * Measure the APCA contrast of every visible text in `scope` against the
 * background it is drawn on, in the page. Returns the texts below their minimum.
 */
export function apcaMisses(page: Page, scope: string): Promise<ApcaMiss[]> {
  return page.evaluate(
    ([scope, min]) => {
      // ---- APCA 0.0.98G-4g (W3C Silver draft), sRGB --------------------------------
      const Y = ([r, g, b]: number[]) =>
        0.2126729 * (r / 255) ** 2.4 + 0.7151522 * (g / 255) ** 2.4 + 0.072175 * (b / 255) ** 2.4;
      const clamp = (y: number) => (y > 0.022 ? y : y + (0.022 - y) ** 1.414);
      const lc = (text: number[], back: number[]) => {
        const t = clamp(Y(text));
        const b = clamp(Y(back));
        if (Math.abs(b - t) < 0.0005) return 0;
        let c: number;
        if (b > t) {
          c = (b ** 0.56 - t ** 0.57) * 1.14; // dark text on a light background
          c = c < 0.1 ? 0 : c - 0.027;
        } else {
          c = (b ** 0.65 - t ** 0.62) * 1.14; // light text on a dark background
          c = c > -0.1 ? 0 : c + 0.027;
        }
        return c * 100;
      };

      // ---- colours: any CSS colour, through a canvas pixel ---------------------------
      const ctx = document.createElement("canvas").getContext("2d", {
        willReadFrequently: true,
      })!;
      const cache = new Map<string, number[]>();
      const rgba = (css: string) => {
        let hit = cache.get(css);
        if (!hit) {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = "#000";
          ctx.fillStyle = css;
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
          hit = [r, g, b, a / 255];
          cache.set(css, hit);
        }
        return hit;
      };
      const over = (top: number[], below: number[]) => {
        const a = top[3];
        return [0, 1, 2].map((i) => top[i] * a + below[i] * (1 - a)).concat(1);
      };

      /**
       * The opaque colour behind a text, or null over an image or gradient. Reads
       * what is painted under the text's centre, so a sibling drawn behind it
       * (a tab indicator, a segmented thumb) counts, then the page around `root`.
       */
      const backdrop = (el: Element, root: Element): number[] | null => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const box = range.getClientRects()[0] ?? el.getBoundingClientRect();
        const stack = document.elementsFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        const from = stack.indexOf(el);
        const under = (from < 0 ? [] : stack.slice(from)).filter((n) => root.contains(n));
        // past the paint stack inside root (or with none, from the text itself): the ancestors
        const tail: Element[] = [];
        for (let n = under.length ? root.parentElement : el; n; n = n.parentElement) tail.push(n);
        const layers: number[][] = [];
        for (const n of [...under, ...tail]) {
          const s = getComputedStyle(n);
          if (s.backgroundImage !== "none" || /^(IMG|VIDEO|CANVAS|svg)$/.test(n.tagName))
            return null;
          const c = rgba(s.backgroundColor);
          if (c[3] > 0) layers.push(c);
          if (c[3] >= 1) break;
        }
        // the page canvas: the root's colour, else white
        let base = rgba(getComputedStyle(document.documentElement).backgroundColor);
        if (base[3] < 1) base = over(base, [255, 255, 255, 1]);
        if (layers.length && layers[layers.length - 1][3] >= 1) base = layers.pop()!;
        for (const c of layers.reverse()) base = over(c, base);
        return base;
      };

      const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) return false;
        for (let n: Element | null = el; n; n = n.parentElement) {
          const s = getComputedStyle(n);
          if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0)
            return false;
          // visually hidden (sr-only) text
          if (s.position === "absolute" && s.clip === "rect(0px, 0px, 0px, 0px)") return false;
        }
        return true;
      };
      /** Opacity of the element and its ancestors, which fades its text. */
      const fade = (el: Element) => {
        let o = 1;
        for (let n: Element | null = el; n; n = n.parentElement)
          o *= Number(getComputedStyle(n).opacity);
        return o;
      };

      // hit-test everything, including pointer-events: none decorations
      const probe = document.createElement("style");
      probe.textContent = "*{pointer-events:auto!important}";
      document.head.append(probe);
      const misses = [];
      const seen = new Set<Element>();
      for (const root of document.querySelectorAll(scope)) {
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let node = walk.nextNode(); node; node = walk.nextNode()) {
          const el = node.parentElement;
          if (!el || seen.has(el) || !node.textContent?.trim()) continue;
          seen.add(el);
          if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/.test(el.tagName)) continue;
          if (el.closest(':disabled, [aria-disabled="true"], [data-disabled]')) continue;
          // the label of a disabled control (it sits beside the control, not inside it)
          if ((el.closest("label") as HTMLLabelElement | null)?.control?.matches(":disabled"))
            continue;
          if (!visible(el)) continue;
          const r = el.getBoundingClientRect();
          if (r.top < 0 || r.bottom > innerHeight) el.scrollIntoView({ block: "center" });
          const s = getComputedStyle(el);
          const bg = backdrop(el, root);
          if (!bg) continue;
          const fg = rgba(s.color);
          const text = over([fg[0], fg[1], fg[2], fg[3] * fade(el)], bg);
          const size = parseFloat(s.fontSize);
          const weight = Number(s.fontWeight) || 400;
          const need = !/[\p{L}\p{N}]/u.test(node.textContent)
            ? min.symbol
            : size >= 24 || (size >= 18 && weight >= 600)
              ? min.large
              : min.text;
          const value = Math.abs(lc(text, bg));
          if (value + 0.5 < need) {
            const id = (e: Element) =>
              e.tagName.toLowerCase() +
              (e.getAttribute("role") ? `[role=${e.getAttribute("role")}]` : "") +
              ([...e.classList].find((c) => c.startsWith("sb-")) ?? "");
            misses.push({
              text: node.textContent.trim().slice(0, 40),
              where: [el, el.parentElement]
                .filter(Boolean)
                .map((e) => id(e!))
                .join(" < "),
              lc: Math.round(value * 10) / 10,
              min: need,
              size,
              weight,
              fg: `rgb(${text.slice(0, 3).map(Math.round).join(", ")})`,
              bg: `rgb(${bg.slice(0, 3).map(Math.round).join(", ")})`,
            });
          }
        }
      }
      probe.remove();
      return misses;
    },
    [scope, APCA_MIN] as const,
  );
}
