// Docs language (English / Mongolian). No library, no provider: a tiny store
// in localStorage, read with useSyncExternalStore like the theme.
//
// What is translated: the docs chrome (header, sidebar, search, TOC, buttons),
// group names, page descriptions, common section headings and the guide
// pages. Component names, props and code stay as they are in the API.
import { useSyncExternalStore } from "react";

export type Lang = "en" | "mn";

const KEY = "sabled-docs-lang";
const listeners = new Set<() => void>();

const initial = (): Lang => {
  if (typeof window === "undefined") return "en";
  const saved = localStorage.getItem(KEY);
  if (saved === "en" || saved === "mn") return saved;
  return navigator.language?.toLowerCase().startsWith("mn") ? "mn" : "en";
};

let current: Lang = initial();
if (typeof document !== "undefined") document.documentElement.lang = current;

export const setLang = (lang: Lang) => {
  current = lang;
  localStorage.setItem(KEY, lang);
  document.documentElement.lang = lang;
  listeners.forEach((l) => l());
};

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export const useLang = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => "en" as Lang,
  );

const ui = {
  "nav.open": { en: "Open navigation", mn: "Цэс нээх" },
  "nav.close": { en: "Close navigation", mn: "Цэс хаах" },
  "nav.docs": { en: "Documentation", mn: "Баримт бичиг" },
  "landing.docs": { en: "Docs", mn: "Баримт" },
  "landing.components": { en: "Components", mn: "Компонентууд" },
  "theme.light": { en: "Switch to light mode", mn: "Цайвар горим руу шилжих" },
  "theme.dark": { en: "Switch to dark mode", mn: "Бараан горим руу шилжих" },
  "lang.switch": { en: "Монгол хэл рүү шилжих", mn: "Switch to English" },
  "toc.title": { en: "On this page", mn: "Энэ хуудсанд" },
  "toc.top": { en: "Back to top", mn: "Дээш буцах" },
  "search.button": { en: "Search docs…", mn: "Хайх…" },
  "search.label": { en: "Search documentation", mn: "Баримт бичгээс хайх" },
  "search.placeholder": {
    en: "Search components, sections and props…",
    mn: "Компонент, хэсэг, prop хайх…",
  },
  "search.empty": { en: "No results for", mn: "Илэрц олдсонгүй:" },
  "search.results": { en: "Results", mn: "Илэрц" },
  "search.pages": { en: "Pages", mn: "Хуудас" },
  "search.sections": { en: "Sections", mn: "Хэсэг" },
  "search.props": { en: "Props", mn: "Props" },
  "search.move": { en: "to move", mn: "шилжих" },
  "search.open": { en: "to open", mn: "нээх" },
  "search.count": { en: "{n} results", mn: "{n} илэрц" },
  "code.copy": { en: "Copy", mn: "Хуулах" },
  "code.copied": { en: "Copied", mn: "Хуулсан" },
  "code.failed": { en: "Copy failed", mn: "Хуулж чадсангүй" },
  "code.showAll": { en: "Show all {n} lines", mn: "Бүх {n} мөрийг харах" },
  "code.showLess": { en: "Show less", mn: "Хураах" },
  "example.light": { en: "Show this example in light mode", mn: "Жишээг цайвар горимд харах" },
  "example.dark": { en: "Show this example in dark mode", mn: "Жишээг бараан горимд харах" },
  "props.prop": { en: "Prop", mn: "Prop" },
  "props.type": { en: "Type", mn: "Төрөл" },
  "props.default": { en: "Default", mn: "Анхдагч" },
  "props.description": { en: "Description", mn: "Тайлбар" },
  "props.required": { en: "required", mn: "заавал" },
  "heading.link": { en: "Link to this section", mn: "Энэ хэсгийн холбоос" },
  "page.source": { en: "Source", mn: "Эх код" },
  "page.copiedImport": { en: "Copied import", mn: "Import хуулсан" },
  "page.prev": { en: "Previous", mn: "Өмнөх" },
  "page.next": { en: "Next", mn: "Дараах" },
  "page.pagination": { en: "Pagination", mn: "Хуудаслалт" },
  "page.edit": { en: "Edit this page on GitHub", mn: "Энэ хуудсыг GitHub дээр засах" },
  "404.title": { en: "This page doesn't exist", mn: "Ийм хуудас байхгүй" },
  "404.body": {
    en: "It may have moved when the docs were reorganised.",
    mn: "Баримт бичгийг шинэчлэх үед өөр газар шилжсэн байж магадгүй.",
  },
  "404.home": { en: "Go to the introduction", mn: "Танилцуулга руу очих" },
  "playground.controls": { en: "Playground controls", mn: "Playground-ийн тохиргоо" },
  "playground.reset": { en: "Reset", mn: "Анхны байдал" },
} satisfies Record<string, Record<Lang, string>>;

export type UiKey = keyof typeof ui;

export const translate = (lang: Lang, key: UiKey, vars?: Record<string, string | number>) => {
  let s: string = ui[key][lang];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
};

export const useT = () => {
  const lang = useLang();
  return (key: UiKey, vars?: Record<string, string | number>) => translate(lang, key, vars);
};

/** Sidebar group names. */
const groupTitles: Record<string, string> = {
  "Getting started": "Эхлэх",
  Form: "Форм",
  "Data display": "Өгөгдөл харуулах",
  Navigation: "Навигаци",
  Feedback: "Хариу үйлдэл",
  Utility: "Туслах",
};

/** Guide page titles (component pages keep their API name). */
const pageTitles: Record<string, string> = {
  introduction: "Танилцуулга",
  installation: "Суулгах",
  theming: "Theme тохируулах",
};

/** Page descriptions by page id. */
const pageDescriptions: Record<string, string> = {
  introduction:
    "Өөрөө стильдэгддэг, хүртээмжтэй React компонентууд: provider, CSS import, тохиргоо шаардлагагүй.",
  installation: "sabled-ийг React, Vite эсвэл Next.js төсөлд нэг командаар нэмнэ.",
  theming:
    "Өнгө, булангийн радиус, цайвар/бараан горимыг ажиллаж байхад нь солино: provider ч, дахин build ч хэрэггүй.",
  button: "Үйлдэл эхлүүлэх эсвэл хуудас руу шилжих товч: variant, өнгө, icon, ачаалах төлөвтэй.",
  input:
    "Нэг мөрт текст талбар: label, тусламжийн текст, шалгалт, цэвэрлэх товч, нууц үг харах товчтой.",
  textarea: "Агуулгаараа өндөрсдөг олон мөрт текст талбар, тэмдэгтийн тоолууртай.",
  select: "Жагсаалтаас нэг эсвэл хэд хэдэн утга сонгоно: хайлт, бүлэг, бүрэн гарын удирдлагатай.",
  checkbox: "Нэг сонголтыг асааж унтраана, тодорхойгүй (indeterminate) төлөвтэй.",
  radio: "Бүлгээс яг нэг сонголт хийнэ, сумтай товчоор шилжинэ.",
  switch: "Тохиргоог шууд асааж унтраана, ачаалах төлөвтэй.",
  "number-input": "Тоон талбар: нэмэх/хасах товч, гараар алхам, хязгаар, орон нутгийн форматтай.",
  slider: "Зам дагуу чирж тоо эсвэл муж сонгоно, тэмдэглэгээ, форматтай утгатай.",
  "date-picker":
    "Гараар удирдахад тохиромжтой календарь нээдэг талбар: хязгаар, сонгох боломжгүй өдөр, хэлтэй.",
  upload: "Файл сонгох эсвэл чирч оруулах, шалгах, явцтай болон дахин оролдох боломжтой илгээх.",
  form: "Илгээх үед шалгана: browser-ийн шалгалт, өөрийн дүрэм эсвэл серверийн алдаа, энгийн утгаа авна.",
  card: "Нэг сэдэвтэй агуулга, үйлдлийг бүлэглэнэ, дарж болдог хувилбартай.",
  badge: "Өөр элемент дээр наах тоо эсвэл төлөвийн цэг, эсвэл бие даасан шошго.",
  avatar: "Хүн эсвэл байгууллагыг зураг, эхний үсэг, icon-оор харуулна.",
  tooltip: "Hover, focus эсвэл дарахад гарах богино зөвлөмж, Escape-ээр хаагдана.",
  popover: "Trigger-т наалдсан хөвөгч самбар: холбоос, товч эсвэл форм.",
  chip: "Таг, шүүлтүүр, төлөв эсвэл хүнийг харуулах жижиг шошго, устгаж болно.",
  divider: "Хэсгүүдийн хоорондох нимгэн шугам, хэвтээ эсвэл босоо, шошготой.",
  skeleton: "Ачаалж буй агуулгын хэлбэрийг дуурайсан орлуулагч.",
  empty: "Өгөгдөл хараахан байхгүй үед юу харуулах, юу хийхийг зааварлана.",
  accordion: "Холбоотой агуулгын хэсгүүдийг нэг нэгээр эсвэл хэд хэдээр нь нээж хаана.",
  table: "Өгөгдлийн мөрүүд: эрэмбэлэх, мөр сонгох, ачаалах болон хоосон төлөвтэй.",
  tree: "Нээгддэг, хаагддаг шаталсан жагсаалт: сонголт, шаталсан checkbox-той.",
  tabs: "Холбоотой агуулгын харагдацуудын хооронд шилжинэ, сонголтыг дагадаг заагчтай.",
  pagination: "Хуудсанд хуваасан урт жагсаалтаар шилжинэ.",
  steps: "Захиалга, тохиргоо зэрэг дарааллын явцыг харуулна.",
  dropdown: "Товчноос нээгддэг үйлдэл, сонголтын цэс, гараар бүрэн удирдана.",
  alert: "Хуудас эсвэл ажлын тухай мэдэгдэл: мэдээлэл, амжилт, анхааруулга, алдаа.",
  modal: "Хуудасны дээр гарах цонх: focus-ийг барина, гүйлгэлтийг түгжинэ, Escape-ээр хаагдана.",
  drawer: "Захаас гулсаж гарах самбар: шүүлтүүр, дэлгэрэнгүй эсвэл форм.",
  message: "message()-ээр хаанаас ч дууддаг богино toast мэдэгдэл, promise төлөвтэй.",
  notification: "Гарчиг, тайлбар, үйлдэлтэй карт, notification()-ээр хаанаас ч нээнэ.",
  confirm: "Устгах мэт үйлдлийн өмнө await confirm()-оор асууна: state ч, JSX ч хэрэггүй.",
  progress: "Үйлдэл хэр явсныг шугам эсвэл тойргоор харуулна.",
  spinner: "Ачаалж байгааг дангаар эсвэл ачаалж буй агуулгыг бүрхэж харуулна.",
};

/** Section headings used across the component pages. */
const headings: Record<string, string> = {
  Playground: "Playground",
  "Try it": "Туршиж үзэх",
  Principles: "Зарчим",
  Components: "Компонентууд",
  Install: "Суулгах",
  "Install via npm": "npm-ээр суулгах",
  "Install via yarn": "yarn-аар суулгах",
  "Install via pnpm": "pnpm-ээр суулгах",
  "No CSS Import Needed": "CSS import хэрэггүй",
  "Server rendering (Next.js)": "Server рендер (Next.js)",
  "TypeScript Support": "TypeScript",
  "Tailwind CSS Integration": "Tailwind CSS-тэй хамт",
  Requirements: "Шаардлага",
  "Use a component": "Компонент ашиглах",
  "Dark mode": "Бараан горим",
  "Theme builder": "Theme бүтээгч",
  "With CSS only": "Зөвхөн CSS-ээр",
  "Styling inner parts (classNames)": "Дотоод хэсгийг стильдэх (classNames)",
  "Next.js": "Next.js",
  "Server rendering": "Server рендер",
  "Basic Usage": "Үндсэн хэрэглээ",
  "API Reference": "API",
  Sizes: "Хэмжээ",
  Variants: "Variant-ууд",
  Colors: "Өнгө",
  Controlled: "Controlled",
  Accessibility: "Хүртээмж (a11y)",
  States: "Төлөв",
  Radius: "Радиус",
  Placement: "Байрлал",
  Placements: "Байрлал",
  Disabled: "Идэвхгүй",
  "With Label": "Label-тай",
  "With label": "Label-тай",
  "With Icons": "Icon-той",
  Vertical: "Босоо",
  "Multiple selection": "Олныг сонгох",
  "Colors and sizes": "Өнгө ба хэмжээ",
  "With description": "Тайлбартай",
  "With Description": "Тайлбартай",
  "With action": "Үйлдэлтэй",
  "With an action": "Үйлдэлтэй",
  "Your own rules": "Өөрийн дүрэм",
  "Wrapping content": "Агуулгыг бүрхэх",
  "Wrapping Content": "Агуулгыг бүрхэх",
  "Without icon": "Icon-гүй",
  "Without Icon": "Icon-гүй",
  "With pagination": "Хуудаслалттай",
  "With a form": "Формтой",
  "Variants and states": "Variant ба төлөв",
  Loading: "Ачаалж байна",
  Events: "Үйл явдал",
  Customization: "Өөрчлөх",
  "Custom styles": "Өөрийн стиль",
  Examples: "Жишээ",
  Usage: "Хэрэглээ",
  Orientation: "Чиглэл",
  Validation: "Шалгалт",
  Sorting: "Эрэмбэлэх",
  Selection: "Сонголт",
};

export const groupTitle = (lang: Lang, title: string) =>
  lang === "mn" ? (groupTitles[title] ?? title) : title;

export const pageTitle = (lang: Lang, id: string, title: string) =>
  lang === "mn" ? (pageTitles[id] ?? title) : title;

export const pageDescription = (lang: Lang, id: string, description: string) =>
  lang === "mn" ? (pageDescriptions[id] ?? description) : description;

export const heading = (lang: Lang, title: string) =>
  lang === "mn" ? (headings[title] ?? title) : title;

/** Inline prose in both languages: `tx("Hello", "Сайн уу")`. */
export const useTx = () => {
  const lang = useLang();
  return <T,>(en: T, mn: T): T => (lang === "mn" ? mn : en);
};
