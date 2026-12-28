import { findPage } from "./nav";
import { pageDescription, pageTitle, type Lang } from "./i18n";
import { localize } from "./router";

const searchTitles: Record<string, [string, string]> = {
  introduction: [
    "React components and TypeScript examples",
    "React компонентууд ба TypeScript жишээ",
  ],
  installation: [
    "Install Sabled UI in Vite or Next.js",
    "Vite болон Next.js төсөлд Sabled UI суулгах",
  ],
  blocks: [
    "React dashboard, sign-in and settings templates",
    "React хяналтын самбар, нэвтрэх болон тохиргооны загвар",
  ],
  integrations: [
    "React Hook Form, Zod, TanStack Query and Tailwind with Sabled UI",
    "Sabled UI-г React Hook Form, Zod, TanStack Query, Tailwind-тай хэрэглэх",
  ],
  theming: ["React themes, colors and dark mode", "React загвар, өнгө ба бараан горим"],
  languages: [
    "Translate React components without a provider",
    "React компонентуудыг provider-гүйгээр орчуулах",
  ],
  "bundle-size": [
    "React component bundle size per component",
    "React компонент бүрийн багцын хэмжээ",
  ],
  "data-table": [
    "React Data Table with server-side pagination",
    "Серверээс хуудаслаж унших React хүснэгт",
  ],
  "date-picker": [
    "React Date Picker with keyboard navigation",
    "Гараар удирдах React огноо сонгогч",
  ],
  "form-builder": ["React Form Builder for multi-step forms", "Олон алхамтай React маягт үүсгэх"],
  "line-chart": ["React Line Chart with multiple series", "Олон цуваатай React шугаман график"],
};

export function metadata(origin: string, path: string, lang: Lang) {
  const page = findPage(path);
  const mn = lang === "mn";
  const name = page ? pageTitle(lang, page.id, page.title) : mn ? "Нүүр" : "Home";
  const topic =
    page &&
    (searchTitles[page.id]?.[mn ? 1 : 0] ??
      (page.component ? (mn ? name + " React компонент" : "React " + name + " component") : name));
  const title = topic
    ? topic.includes("Sabled UI")
      ? topic
      : topic + " | Sabled UI"
    : mn
      ? "Sabled UI | React болон TypeScript компонентын сан"
      : "Sabled UI | React UI library with 150+ React components";
  const description = page
    ? pageDescription(lang, page.id, page.description)
    : mn
      ? "Sabled UI бол нээлттэй эхийн React UI сан: маягт, хүснэгт, графикийн 150 гаруй компонент. Жишээг туршиж, TypeScript кодыг нь хуулж ашиглаарай."
      : "Sabled UI is an open-source React UI library: 150+ components for forms, tables, charts and dashboards. Try live examples and copy TypeScript code. No CSS import.";
  const en = origin + path,
    mongolian = origin + localize(path, "mn");
  const url = mn ? mongolian : en;
  const image = origin + "/og.png";
  const home = origin + localize("/", lang);
  const crumbs = [{ name: "Sabled UI", item: home }];
  if (page && page.path !== "/docs")
    crumbs.push({ name: mn ? "Заавар" : "Docs", item: origin + localize("/docs", lang) });
  if (page) crumbs.push({ name, item: url });
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": origin + "/#site",
        url: origin + "/",
        name: "Sabled UI",
        alternateName: ["Sabled", "sabled", "sabled UI library"],
        inLanguage: ["en", "mn"],
      },
      {
        "@type": page ? "TechArticle" : "WebPage",
        "@id": url + "#page",
        about: { "@id": origin + "/#library" },
        url,
        name: title,
        headline: page
          ? name
          : mn
            ? "Загвар нь бэлэн React UI сан."
            : "A React UI library with built-in styles.",
        description,
        inLanguage: lang,
        image,
        isPartOf: { "@id": origin + "/#site" },
      },
      {
        "@type": "SoftwareSourceCode",
        "@id": origin + "/#library",
        name: "Sabled UI",
        programmingLanguage: "TypeScript",
        runtimePlatform: "React",
        license: "https://opensource.org/license/mit",
        codeRepository: "https://github.com/Shinebayr2005/sabled",
        alternateName: "sabled",
        description: "Open-source React UI library for TypeScript with 150+ components.",
        keywords: "React UI library, React components, TypeScript, component library",
        sameAs: ["https://www.npmjs.com/package/sabled", "https://github.com/Shinebayr2005/sabled"],
        url: origin + "/",
      },
      ...(page
        ? [
            {
              "@type": "BreadcrumbList",
              itemListElement: crumbs.map(({ name, item }, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name,
                item,
              })),
            },
          ]
        : []),
    ],
  };
  return {
    title,
    url,
    alternates: { en, mn: mongolian, "x-default": en },
    meta: {
      description,
      "og:site_name": "Sabled UI",
      "og:locale:alternate": mn ? "en_US" : "mn_MN",
      "og:title": title,
      "og:description": description,
      "og:url": url,
      "og:image": image,
      "og:type": page ? "article" : "website",
      "og:locale": mn ? "mn_MN" : "en_US",
      "twitter:card": "summary_large_image",
      "twitter:title": title,
      "twitter:description": description,
      "twitter:image": image,
    },
    schema,
  };
}
export function applyMetadata(path: string, lang: Lang) {
  document.documentElement.lang = lang;
  if (path !== "/" && !findPage(path)) {
    document.title = lang === "mn" ? "Хуудас олдсонгүй | Sabled UI" : "Page not found | Sabled UI";
    if (!document.querySelector('meta[name="robots"]')) {
      const robots = document.createElement("meta");
      robots.name = "robots";
      robots.content = "noindex";
      robots.dataset.missing = "true";
      document.head.append(robots);
    }
    return;
  }
  document.querySelector('meta[data-missing="true"]')?.remove();
  const origin = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
  const info = metadata(origin ? new URL(origin).origin : location.origin, path, lang);
  document.title = info.title;
  for (const [key, value] of Object.entries(info.meta)) {
    document
      .querySelector("meta[" + (key.startsWith("og:") ? "property" : "name") + '="' + key + '"]')
      ?.setAttribute("content", value);
  }
  document.querySelector('link[rel="canonical"]')?.setAttribute("href", info.url);
  for (const [key, value] of Object.entries(info.alternates))
    document.querySelector('link[hreflang="' + key + '"]')?.setAttribute("href", value);
  const schema = document.getElementById("page-schema");
  if (schema) schema.textContent = JSON.stringify(info.schema);
}
