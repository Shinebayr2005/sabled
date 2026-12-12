import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { build } from "vite";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pages } from "../src/nav.ts";

const base =
  process.env.DOCS_ORIGIN ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "");
const origin = base ? new URL(base).origin : "";
const template = readFileSync("dist/index.html", "utf8");
// Build the same React tree that the client hydrates, without a runtime server.
await build({
  build: { ssr: "src/App.tsx", outDir: "dist-ssr", copyPublicDir: false },
  ssr: { noExternal: ["sabled"] },
  logLevel: "error",
});
const { default: App } = await import("../dist-ssr/App.js");
const landing = renderToString(createElement(App));
writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\n" + (origin ? "Sitemap: " + origin + "/sitemap.xml\n" : ""),
);
const props = JSON.parse(readFileSync("src/generated/props.json", "utf8"));
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const routes = [
  {
    path: "/",
    title: "React components that style themselves",
    description:
      "No provider. No CSS import. Accessible React components, examples and TypeScript APIs.",
  },
  ...pages,
];
for (const page of routes) {
  const title = escape(page.title) + " · sabled";
  const description = escape(page.description);
  const rows = props[page.component] ?? [];
  const content =
    "<main><h1>" +
    escape(page.title) +
    "</h1><p>" +
    description +
    "</p>" +
    (rows.length
      ? "<h2>API</h2><dl>" +
        rows
          .map(
            (p) =>
              "<dt>" +
              escape(p.name) +
              "</dt><dd>" +
              escape(p.type + " " + p.description) +
              "</dd>",
          )
          .join("") +
        "</dl>"
      : "") +
    "<nav>" +
    pages
      .filter((p) => !page.component || !p.component)
      .map((p) => '<a href="' + p.path + '">' + escape(p.title) + "</a>")
      .join(" ") +
    "</nav></main>";
  const dir = "dist" + page.path;
  mkdirSync(dir, { recursive: true });
  const html = template
    .replace(
      /<title>.*?<\/title>/,
      () => "<title>" + title + '</title><link rel="canonical" href="' + origin + page.path + '">',
    )
    .replace(
      /(<meta\s+(?:name="description"|property="og:description")\s+content=")[^"]*/g,
      (_, prefix) => prefix + description,
    )
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix) => prefix + title)
    .replace('content="/og.png"', 'content="' + origin + '/og.png"')
    .replace('<div id="root"></div>', () =>
      page.path === "/"
        ? '<div id="root" data-prerendered>' + landing + "</div>"
        : '<div id="root"><noscript>' + content + "</noscript></div>",
    );
  writeFileSync(dir + "/index.html", html);
}
if (origin)
  writeFileSync(
    "dist/sitemap.xml",
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      routes.map((p) => "<url><loc>" + origin + p.path + "</loc></url>").join("") +
      "</urlset>",
  );
