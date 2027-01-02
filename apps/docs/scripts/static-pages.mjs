import { build } from "vite";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
process.env.NODE_ENV = "production";
const { createElement } = await import("react");
const { prerenderToNodeStream } = await import("react-dom/static");
const { pages, movedPath } = await import("../src/nav.ts");
const { redirects } = JSON.parse(readFileSync("vercel.json", "utf8"));

const origin = new URL(process.env.DOCS_ORIGIN || "https://sabled.vercel.app").origin;
const template = readFileSync("dist/index.html", "utf8");
await build({
  build: { ssr: "src/ssr.ts", outDir: "dist-ssr", copyPublicDir: false },
  ssr: { noExternal: ["sabled"] },
  logLevel: "error",
});
const { default: App, metadata } = await import("../dist-ssr/ssr.js");
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const api = JSON.parse(readFileSync("dist/sabled-api.json", "utf8"));
const index = readFileSync("dist/llms.txt", "utf8");
mkdirSync("dist/api", { recursive: true });
for (const [name, example] of Object.entries(api.standalone)) {
  const path = "/api/" + name + ".json";
  const props = api.props[name];
  if (!index.includes("(" + origin + path + ")") || !props)
    throw Error("Missing reference for " + name);
  writeFileSync(
    "dist" + path,
    JSON.stringify(
      {
        package: "sabled",
        version: api.version,
        name,
        import: "import { " + name + " } from 'sabled'",
        reference: origin + "/sabled-api.json",
        events: props.filter((p) => /^on[A-Z]/.test(p.name)).map((p) => p.name),
        props,
        example,
      },
      null,
      2,
    ),
  );
}
const dates = new Map();
try {
  const log = execFileSync(
    "git",
    [
      "log",
      "--no-renames",
      "--name-only",
      "--format=%cI",
      "--",
      "src/pages",
      "src/components/Hero.tsx",
      "../../packages/sabled/src/components",
    ],
    { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
  );
  let date;
  for (const line of log.split(/\r?\n/)) {
    if (/^\d{4}-\d\d-\d\dT/.test(line)) date = line.slice(0, 10);
    else if (line && date && !dates.has(line)) dates.set(line, date);
  }
} catch {
  console.warn("Git history unavailable, omitting lastmod");
}
function modified(page) {
  const files = page.component
    ? ["apps/docs/src/pages/components/" + page.title + "Docs.tsx"]
    : page.path === "/"
      ? ["apps/docs/src/pages/Landing.tsx", "apps/docs/src/components/Hero.tsx"]
      : ["apps/docs/src/pages/" + page.id[0].toUpperCase() + page.id.slice(1) + ".tsx"];
  return files
    .map((f) => dates.get(f))
    .filter(Boolean)
    .sort()
    .pop();
}
const titles = new Set(),
  descriptions = new Set(),
  locations = new Set();
const urls = [];
// the text fonts each language starts with, asked for before the CSS is read
const fontFiles = readdirSync("dist/assets").filter((f) => f.endsWith(".woff2"));
const preloads = (lang) =>
  ["latin", ...(lang === "mn" ? ["cyrillic", "cyrillic-ext"] : [])].map((set) => {
    const file = fontFiles.find((f) => f.startsWith("inter-" + set + "-wght-normal-"));
    if (!file) throw Error("Missing font inter-" + set);
    return (
      '<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/' + file + '">'
    );
  });
const links = new Map();
for (const page of [{ path: "/", id: "home" }, ...pages]) {
  for (const lang of ["en", "mn"]) {
    const { title, url, alternates, meta, schema } = metadata(origin, page.path, lang);
    const path = new URL(url).pathname;
    const errors = [];
    const { prelude } = await prerenderToNodeStream(createElement(App, { path }), {
      // whole pages in place: React otherwise sends a big one hidden at the end and
      // moves it up with a script, which jumps, and shows nothing without scripts
      progressiveChunkSize: Infinity,
      onError(error) {
        errors.push(error);
      },
    });
    let content = "";
    prelude.setEncoding("utf8");
    for await (const part of prelude) content += part;
    if (errors.length) throw new Error("SSR failed for " + path, { cause: errors[0] });
    const head = [
      "<title>" + escape(title) + "</title>",
      ...preloads(lang),
      '<link rel="canonical" href="' + escape(url) + '">',
      ...Object.entries(alternates).map(
        ([key, href]) =>
          '<link rel="alternate" hreflang="' + key + '" href="' + escape(href) + '">',
      ),
      ...Object.entries(meta).map(
        ([key, value]) =>
          "<meta " +
          (key.startsWith("og:") ? "property" : "name") +
          '="' +
          key +
          '" content="' +
          escape(value) +
          '">',
      ),
      '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
      '<script type="application/ld+json" id="page-schema">' +
        JSON.stringify(schema).replaceAll("<", "\\u003c") +
        "</script>",
    ].join("\n");
    const html = template
      .replace('<html lang="en">', '<html lang="' + lang + '">')
      .replace("<title>sabled</title>", () => head)
      .replace(
        '<div id="root"></div>',
        () => '<div id="root" data-prerendered>' + content + "</div>",
      );
    if (
      /\u2014|&(?:mdash|#8212|#x2014);/i.test(
        head + content.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, ""),
      ) ||
      !html.includes('<html lang="' + lang + '">') ||
      !html.includes('rel="canonical" href="' + escape(url) + '"') ||
      !html.includes("application/ld+json") ||
      /<div hidden="" id="S:/.test(content) ||
      !html.includes("<pre") ||
      (html.match(/<h1\b/g) || []).length !== 1 ||
      (html.match(/hreflang="/g) || []).length !== 3 ||
      !title ||
      !meta.description ||
      titles.has(title) ||
      locations.has(url) ||
      descriptions.has(meta.description)
    )
      throw new Error("Invalid or duplicate SEO output for " + path);
    const destinations = new Set();
    for (const [, href] of content.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/gi)) {
      const link = new URL(href.replaceAll("&amp;", "&"), url);
      if (link.origin === origin) {
        links.set(link.pathname, path);
        destinations.add(link.pathname + link.hash);
      }
    }
    const prefix = lang === "mn" ? "/mn" : "";
    if (page.path === "/" && !destinations.has(prefix + "/docs#components"))
      throw Error("Missing catalog link from " + path);
    if (page.path === "/docs") {
      for (const entry of pages.filter((entry) => entry.component))
        if (!destinations.has(prefix + entry.path))
          throw Error("Unlinked component " + entry.path + " on " + path);
    }
    for (const href of Object.values(alternates)) links.set(new URL(href).pathname, path);
    titles.add(title);
    locations.add(url);
    descriptions.add(meta.description);
    mkdirSync("dist" + path, { recursive: true });
    writeFileSync("dist" + path + "/index.html", html);
    const date = modified(page);
    urls.push(
      "<url><loc>" +
        escape(url) +
        "</loc>" +
        Object.entries(alternates)
          .map(
            ([key, href]) =>
              '<xhtml:link rel="alternate" hreflang="' + key + '" href="' + escape(href) + '"/>',
          )
          .join("") +
        (date ? "<lastmod>" + date + "</lastmod>" : "") +
        "</url>",
    );
  }
}
const { default: moved } = await import("../src/moved.json", { with: { type: "json" } });
for (const old of Object.keys(moved))
  for (const prefix of ["", "/mn"]) {
    const rule = redirects.find((r) => r.source === prefix + old);
    if (rule?.destination !== prefix + movedPath(old))
      throw Error("vercel.json does not redirect " + prefix + old + " like src/moved.json");
  }
for (const [target, source] of links) {
  if (!locations.has(origin + target) && !existsSync("dist" + target))
    throw Error("Broken internal link from " + source + " to " + target);
}
writeFileSync(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.join("\n") +
    "\n</urlset>",
);
writeFileSync("dist/robots.txt", "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml\n");
writeFileSync(
  "dist/404.html",
  template.replace(
    "<title>sabled</title>",
    '<title>Page not found | Sabled UI</title><meta name="robots" content="noindex" data-missing="true">',
  ),
);
console.log("Pre-rendered", urls.length, "localized pages");
