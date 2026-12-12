// Generates every brand file from src/brand/mark.ts, so they all match:
//   public/favicon.svg        follows the OS light/dark scheme
//   public/favicon.ico        16, 32 and 48 px, for old browsers and tools
//   public/apple-touch-icon.png, icon-192.png, icon-512.png, site.webmanifest
//   public/og.png             1200 × 630 social preview
//   ../../assets/brand/*.svg  logo files for the READMEs
//
// Run after changing the mark:  node scripts/gen-brand.mjs
// Needs Playwright's Chromium (already a dev dependency of the repo).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { DARK, LIGHT, MARK_VIEWBOX, markShapes, markSvg } from "../src/brand/mark.ts";

const here = dirname(fileURLToPath(import.meta.url));
const pub = join(here, "../public");
const assets = join(here, "../../../assets/brand");
mkdirSync(assets, { recursive: true });

const write = (path, data) => {
  writeFileSync(path, data);
  console.log("  wrote", path.replace(join(here, "../../.."), "").replaceAll("\\", "/"));
};

// --- SVGs --------------------------------------------------------------

// favicon: colours by class, swapped under prefers-color-scheme: dark
const byClass = markShapes({ ink: "I", accent: "A", soft: "S", paper: "P" }).replace(
  /fill="([IASP])"/g,
  (_, k) => `class="${k.toLowerCase()}"`,
);
const css = (c) => `.i{fill:${c.ink}}.a{fill:${c.accent}}.s{fill:${c.soft}}.p{fill:${c.paper}}`;
write(
  join(pub, "favicon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARK_VIEWBOX}"><style>${css(LIGHT)}@media (prefers-color-scheme:dark){${css(DARK)}}</style>${byClass}</svg>\n`,
);
write(join(assets, "mark.svg"), markSvg(LIGHT) + "\n");
write(join(assets, "mark-dark.svg"), markSvg(DARK) + "\n");

// README logo: the mark and wordmark on their own dark card, so it reads the
// same on light and dark pages. npm drops <picture> and its dark mode is a
// site setting, not the OS one, so a single self-contained image is the only
// thing that works everywhere. logo-dark.svg stays for READMEs already
// published with a <picture> pointing at it.
const banner = () => {
  const c = DARK;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 240" width="840" height="240">` +
    `<defs>` +
    `<radialGradient id="glow" gradientUnits="userSpaceOnUse" cx="700" cy="-40" r="440"><stop offset="0" stop-color="#6366f1" stop-opacity="0.45"/><stop offset="1" stop-color="#6366f1" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="glow2" gradientUnits="userSpaceOnUse" cx="80" cy="300" r="320"><stop offset="0" stop-color="#8b5cf6" stop-opacity="0.22"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient>` +
    `<clipPath id="card"><rect width="840" height="240" rx="28"/></clipPath>` +
    `</defs>` +
    `<g clip-path="url(#card)"><rect width="840" height="240" fill="${c.paper}"/><rect width="840" height="240" fill="url(#glow)"/><rect width="840" height="240" fill="url(#glow2)"/></g>` +
    `<rect x="0.5" y="0.5" width="839" height="239" rx="27.5" fill="none" stroke="#ffffff" stroke-opacity="0.1"/>` +
    `<g transform="translate(136 52) scale(1.2)">${markShapes(c)}</g>` +
    `<text x="304" y="128" font-family="Inter, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="76" font-weight="600" letter-spacing="-3" fill="${c.ink}">sabled</text>` +
    `<text x="308" y="170" font-family="Inter, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="22" fill="#a1a1aa">React components that style themselves.</text>` +
    `</svg>\n`
  );
};
write(join(assets, "logo.svg"), banner());
write(join(assets, "logo-dark.svg"), banner());

// --- PNGs, rendered by Chromium ---------------------------------------

const font = readFileSync(
  join(
    here,
    "../../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  ),
).toString("base64");
const fontFace = `@font-face{font-family:Inter;font-weight:100 900;src:url(data:font/woff2;base64,${font}) format("woff2")}`;

const browser = await chromium.launch();
const page = await browser.newPage();

async function render(html, width, height, transparent = false) {
  await page.setViewportSize({ width, height });
  await page.setContent(
    `<!doctype html><style>${fontFace}*{margin:0}html,body{width:${width}px;height:${height}px;overflow:hidden}</style>${html}`,
  );
  await page.evaluate(() => document.fonts.ready);
  return page.screenshot({ omitBackground: transparent, type: "png" });
}

/** The mark alone on a transparent square (for the .ico). */
const bare = (size) =>
  render(
    `<div style="width:${size}px;height:${size}px">${markSvg(LIGHT, size)}</div>`,
    size,
    size,
    true,
  );

/** The mark on a solid tile, with room around it (app icons get masked). */
const tile = (size, scale = 0.72) =>
  render(
    `<div style="width:${size}px;height:${size}px;background:#fff;display:grid;place-items:center">${markSvg(LIGHT, Math.round(size * scale))}</div>`,
    size,
    size,
  );

write(join(pub, "apple-touch-icon.png"), await tile(180));
write(join(pub, "icon-192.png"), await tile(192));
write(join(pub, "icon-512.png"), await tile(512));

// favicon.ico: an ICO container holding PNG images (supported everywhere)
const sizes = [16, 32, 48];
const pngs = [];
for (const s of sizes) pngs.push(await bare(s));
const header = Buffer.alloc(6 + 16 * pngs.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(pngs.length, 4);
let offset = header.length;
pngs.forEach((png, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(sizes[i], e);
  header.writeUInt8(sizes[i], e + 1);
  header.writeUInt16LE(1, e + 4); // colour planes
  header.writeUInt16LE(32, e + 6); // bits per pixel
  header.writeUInt32LE(png.length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += png.length;
});
write(join(pub, "favicon.ico"), Buffer.concat([header, ...pngs]));

// social preview
const pkg = JSON.parse(readFileSync(join(here, "../../../packages/sabled/package.json"), "utf8"));
write(
  join(pub, "og.png"),
  await render(
    `<div style="position:relative;width:1200px;height:630px;background:#0b0b0d;color:#f4f4f5;font-family:Inter;overflow:hidden">
      <div style="position:absolute;right:-180px;top:-220px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,rgb(99 102 241/.32),transparent 65%)"></div>
      <div style="position:absolute;left:96px;top:92px;display:flex;align-items:center;gap:28px">
        ${markSvg(DARK, 132)}
        <span style="font-size:96px;font-weight:600;letter-spacing:-0.05em">sabled</span>
      </div>
      <p style="position:absolute;left:96px;top:300px;width:900px;font-size:60px;line-height:1.05;font-weight:600;letter-spacing:-0.04em">React components that style themselves.</p>
      <p style="position:absolute;left:96px;bottom:84px;font-size:28px;color:#a1a1aa">No provider · No CSS import · v${pkg.version}</p>
      <p style="position:absolute;right:96px;bottom:80px;padding:14px 22px;border:1px solid #34343b;border-radius:14px;font:500 26px ui-monospace,Consolas,monospace;color:#f4f4f5">npm i sabled</p>
    </div>`,
    1200,
    630,
  ),
);

await browser.close();

write(
  join(pub, "site.webmanifest"),
  JSON.stringify(
    {
      name: "sabled",
      short_name: "sabled",
      description: "React components that style themselves.",
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      theme_color: "#0b0b0d",
      background_color: "#ffffff",
      display: "standalone",
    },
    null,
    2,
  ) + "\n",
);
