import { findPage } from "./nav";
import { pageDescription, pageTitle, type Lang } from "./i18n";
import { localize } from "./router";

export function metadata(origin: string, path: string, lang: Lang) {
  const page = findPage(path);
  const mn = lang === "mn";
  const name = page ? pageTitle(lang, page.id, page.title) : mn ? "Нүүр" : "Home";
  const title = page
    ? name + (page.component ? (mn ? " React компонент" : " React component") : "") + " | Sabled UI"
    : mn
      ? "Sabled UI React компонентын сан"
      : "Sabled UI | React component library for TypeScript";
  const description = page
    ? pageDescription(lang, page.id, page.description)
    : mn
      ? "React, TypeScript төсөлдөө шууд ашиглах бэлэн компонентууд. Загварыг нь туршиж, кодыг нь хуулж аваарай. CSS тусад нь оруулах шаардлагагүй."
      : "Build React interfaces with accessible TypeScript components, interactive examples and API guides. No provider or manual CSS import required.";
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
        alternateName: ["Sabled", "sabled"],
        inLanguage: ["en", "mn"],
      },
      {
        "@type": page ? "TechArticle" : "WebPage",
        "@id": url + "#page",
        about: { "@id": origin + "/#library" },
        url,
        name: title,
        headline: title,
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
        codeRepository: "https://github.com/Shinebayr2005/sabled",
        sameAs: "https://www.npmjs.com/package/sabled",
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
