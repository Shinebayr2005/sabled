// The front page: what sabled is, shown with the real components rather than
// pictures of them. Everything in the showcase is live and can be themed.
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Avatar,
  AvatarGroup,
  Button,
  Calendar,
  Chip,
  Input,
  Progress,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  Tab,
  Tabs,
  confirm,
  message,
  setTheme,
} from "sabled";
import pkg from "sabled/package.json";
import componentSizes from "../component-sizes.json";
import compare from "../bundle-compare.json";
import render from "../render-compare.json";
import tables from "../table-compare.json";
import ssr from "../ssr-compare.json";
import { InstallPill } from "../components/Hero";
import { primaryCta, componentPages } from "../landing";
import { SabledMark } from "../brand/SabledMark";
import { Link } from "../components/Link";
import { REPO } from "../nav";
import { useTx } from "../i18n";

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

const Eyebrow = ({ children }: { children: ReactNode }) => (
  <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-ink-faint">{children}</p>
);

/** Fades a block in when it scrolls into view (instant with reduced motion). */
const Reveal = ({ children, className = "" }: { children: ReactNode; className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setShown(true);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} data-shown={shown} className={`reveal ${className}`}>
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Live showcase                                                       */
/* ------------------------------------------------------------------ */

const ACCENTS = [
  { name: "Indigo", value: "#4f46e5" },
  { name: "Emerald", value: "#059669" },
  { name: "Rose", value: "#e11d48" },
  { name: "Amber", value: "#d97706" },
  { name: "Cyan", value: "#0891b2" },
] as const;
const RADII = ["none", "sm", "md", "lg"] as const;

const Card = ({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) => (
  <div
    className={`relative flex flex-col gap-4 rounded-2xl border border-line bg-panel p-5 max-[365px]:px-2 sm:p-6 ${className}`}
  >
    <span className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-faint">
      {label}
    </span>
    {children}
  </div>
);

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
];

const Showcase = () => {
  const tx = useTx();
  const ref = useRef<HTMLDivElement>(null);
  const [accent, setAccent] = useState<string>(ACCENTS[0].value);
  const [radius, setRadius] = useState<(typeof RADII)[number]>("md");
  const [volume, setVolume] = useState(64);
  const [notify, setNotify] = useState(true);

  useEffect(() => {
    if (ref.current) setTheme({ primary: accent, radius, target: ref.current });
  }, [accent, radius]);

  const publish = async () => {
    const ok = await confirm({
      title: tx("Publish this release?", "Энэ хувилбарыг нийтлэх үү?"),
      content: tx(
        "One await, no state and no JSX for the dialog.",
        "Баталгаажуулах цонхны хариуг await ашиглан авна. Тусдаа state үүсгэх шаардлагагүй.",
      ),
      confirmText: tx("Publish", "Нийтлэх"),
      cancelText: tx("Cancel", "Болих"),
    });
    if (!ok) return message.info(tx("Kept as a draft", "Ноорогоор үлдлээ"));
    await message.promise(new Promise((r) => setTimeout(r, 900)), {
      loading: tx("Publishing…", "Нийтэлж байна…"),
      success: tx("Release published", "Хувилбар нийтлэгдлээ"),
      error: tx("Could not publish", "Нийтэлж чадсангүй"),
    });
  };

  return (
    <section aria-labelledby="showcase-title" className="mx-auto max-w-[80rem] px-5 sm:px-8">
      <div className="flex flex-col gap-6 border-t border-line pt-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Eyebrow>{tx("Live, not a screenshot", "Өөрөө туршаад үзээрэй")}</Eyebrow>
          <h2
            id="showcase-title"
            className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl"
          >
            {tx("Theme it with one call.", "Нэг функцээр загвараа солиорой.")}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <SegmentedControl
            aria-label={tx("Accent colour", "Үндсэн өнгө")}
            size="sm"
            radius="full"
            value={accent}
            onValueChange={setAccent}
            options={ACCENTS.map((a) => ({
              value: a.value,
              label: (
                <>
                  <span
                    aria-hidden="true"
                    className="size-4 rounded-full"
                    style={{ background: a.value }}
                  />
                  <span className="sr-only">{a.name}</span>
                </>
              ),
            }))}
          />
          <SegmentedControl
            aria-label={tx("Corner radius", "Булангийн радиус")}
            size="sm"
            radius="full"
            value={radius}
            options={[...RADII]}
            onValueChange={(value) => setRadius(value as (typeof RADII)[number])}
          />
        </div>
      </div>

      <p className="mt-4 font-mono text-xs text-ink-faint">
        setTheme({"{"} primary: <span className="text-ink">"{accent}"</span>, radius:{" "}
        <span className="text-ink">"{radius}"</span> {"}"})
      </p>

      <div ref={ref} className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-6">
        <Card label="Input · Select · Switch" className="md:col-span-3 lg:col-span-2">
          <Input label={tx("Work email", "Ажлын имэйл")} defaultValue="ada@sabled.dev" clearable />
          <Select label={tx("Role", "Эрх")} options={roles} defaultValue="editor" />
          <Switch checked={notify} onValueChange={setNotify}>
            {tx("Email me on deploy", "Deploy хийхэд мэдэгдэх")}
          </Switch>
        </Card>

        <Card label="confirm() · message()" className="md:col-span-3 lg:col-span-2">
          <pre className="flex-1 overflow-x-auto rounded-xl bg-sunken p-4 font-mono text-[0.78rem] leading-relaxed text-ink-muted">
            <span className="text-accent-ink">const</span> ok ={" "}
            <span className="text-accent-ink">await</span> <span className="text-ink">confirm</span>
            ({"{"}
            {"\n"} title: <span className="text-ink">"Publish?"</span>
            {"\n"}
            {"}"});{"\n"}
            <span className="text-accent-ink">if</span> (ok){" "}
            <span className="text-ink">message</span>.success(
            <span className="text-ink">"Done"</span>);
          </pre>
          <Button color="primary" onClick={publish} fullWidth>
            {tx("Try it: publish", "Туршаад үз: нийтлэх")}
          </Button>
        </Card>

        <Card label="Calendar" className="md:col-span-6 lg:col-span-2 lg:row-span-2">
          <div className="flex flex-1 items-center justify-center overflow-x-auto">
            <Calendar aria-label={tx("Release date", "Гаргах өдөр")} />
          </div>
        </Card>

        <Card label="Tabs · Slider · Progress" className="md:col-span-3 lg:col-span-2">
          <Tabs aria-label={tx("Environment", "Орчин")} variant="underlined" color="primary">
            <Tab id="prod" title="Production">
              <div className="grid gap-5 pt-4">
                <Slider
                  label={tx("Traffic", "Ачаалал")}
                  value={volume}
                  onChange={(v) => setVolume(v as number)}
                  showValue
                  color="primary"
                />
                <Progress
                  label={tx("Build", "Build")}
                  value={volume}
                  showValueLabel
                  color="primary"
                />
              </div>
            </Tab>
            <Tab id="preview" title="Preview">
              <p className="pt-4 text-sm text-ink-muted">
                {tx("Arrow keys move between tabs.", "Сумтай товчоор табуудын хооронд шилжинэ.")}
              </p>
            </Tab>
            <Tab id="dev" title="Development">
              <p className="pt-4 text-sm text-ink-muted">
                {tx("Home and End jump to the ends.", "Home, End товч эхэнд, төгсгөлд нь очно.")}
              </p>
            </Tab>
          </Tabs>
        </Card>

        <Card label="Avatar · Chip · Button" className="md:col-span-3 lg:col-span-2">
          <AvatarGroup max={4}>
            <Avatar name="Ada Lovelace" color="primary" />
            <Avatar name="Alan Turing" color="secondary" />
            <Avatar name="Grace Hopper" color="success" />
            <Avatar name="Linus Torvalds" color="warning" />
            <Avatar name="Margaret Hamilton" />
          </AvatarGroup>
          <div className="flex flex-wrap gap-2">
            <Chip color="primary" variant="flat">
              react
            </Chip>
            <Chip color="success" variant="flat">
              a11y
            </Chip>
            <Chip variant="outlined">typescript</Chip>
          </div>
          <div className="mt-auto flex gap-2">
            <Button color="primary" variant="flat" size="sm">
              {tx("Invite", "Урих")}
            </Button>
            <Button variant="outlined" size="sm">
              {tx("Share", "Хуваалцах")}
            </Button>
          </div>
        </Card>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Marquee of component names                                          */
/* ------------------------------------------------------------------ */

const Marquee = () => {
  // Two short loops keep the decorative strip small. The full directory lives in /docs.
  const names = componentPages.filter((_, i) => i % 8 === 0).map((p) => p.title);
  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="marquee-row flex shrink-0 items-center gap-10 pr-10"
    >
      {names.map((n) => (
        <li key={n} className="flex items-center gap-10 whitespace-nowrap">
          <span className="text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
            {n}
          </span>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
        </li>
      ))}
    </ul>
  );
  return (
    <div
      data-nosnippet=""
      className="marquee relative mt-24 flex overflow-hidden border-y border-line py-6"
    >
      {row(false)}
      {row(true)}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Zero setup                                                          */
/* ------------------------------------------------------------------ */

const Stat = ({ value, label }: { value: string; label: string }) => (
  <div className="border-t border-line pt-5">
    <p className="text-6xl font-semibold tracking-[-0.06em] text-ink sm:text-7xl">{value}</p>
    <p className="mt-2 text-sm text-ink-muted">{label}</p>
  </div>
);

const ZeroSetup = () => {
  const tx = useTx();
  return (
    <section className="mx-auto max-w-[80rem] px-5 py-24 sm:px-8 lg:py-32">
      <Reveal className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <Eyebrow>{tx("The whole setup", "Бүх тохиргоо")}</Eyebrow>
          <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
            {tx("Install. Import. Done.", "Суулгаад шууд ашиглаарай.")}
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-muted">
            {tx(
              "Each component injects only its own stylesheet the first time it renders. Your page's CSS still wins, and server rendering just works.",
              "Компонент анх харагдахдаа өөрт хэрэгтэй загвараа л ачаална. Та өөрийн CSS-ээр загварыг нь өөрчилж болно. Сервер дээр ч ажиллана.",
            )}
          </p>
          <div className="mt-12 grid grid-cols-3 gap-6">
            <Stat value="0" label={tx("providers", "provider")} />
            <Stat value="0" label={tx("CSS imports", "CSS import")} />
            <Stat value="1" label={tx("line to import", "мөр код")} />
          </div>
        </div>
        <div className="relative">
          <div
            aria-hidden="true"
            className="landing-glow-sm absolute -inset-4 sm:-inset-6 rounded-[2rem]"
          />
          <div className="relative overflow-hidden rounded-2xl border border-line bg-panel">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="ml-3 font-mono text-xs text-ink-faint">App.tsx</span>
            </div>
            <pre className="overflow-x-auto p-6 font-mono text-sm leading-7 text-ink-muted">
              <span className="text-accent-ink">import</span> {"{ "}
              <span className="text-ink">Button</span>, <span className="text-ink">message</span>
              {" }"} <span className="text-accent-ink">from</span>{" "}
              <span className="text-ink">"sabled"</span>;{"\n\n"}
              <span className="text-accent-ink">export default function</span>{" "}
              <span className="text-ink">App</span>() {"{"}
              {"\n"} <span className="text-accent-ink">return</span> ({"\n"}
              {"    "}&lt;<span className="text-ink">Button</span> color=
              <span className="text-ink">"primary"</span>
              {"\n"}
              {"      "}onClick={"{"}() =&gt; message.success(
              <span className="text-ink">"Saved"</span>){"}"}&gt;{"\n"}
              {"      "}Save{"\n"}
              {"    "}&lt;/<span className="text-ink">Button</span>&gt;{"\n"}
              {"  "});{"\n"}
              {"}"}
            </pre>
            <div className="flex items-center justify-between gap-4 border-t border-line bg-sunken px-6 py-4">
              <span className="font-mono text-xs text-ink-faint">
                {tx("No <Provider>, no styles.css", "<Provider>, styles.css шаардлагагүй")}
              </span>
              <Button
                color="primary"
                size="sm"
                onClick={() => message.success(tx("Saved", "Хадгаллаа"))}
              >
                {tx("Save", "Хадгалах")}
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Bundle size                                                         */
/* ------------------------------------------------------------------ */

// The components people reach for first, measured by npm run size:update.
const FEATURED = [
  "Button",
  "Input",
  "Checkbox",
  "Switch",
  "Tabs",
  "Tooltip",
  "Modal",
  "Popover",
  "Select",
  "DatePicker",
  "Table",
  "DataTable",
  "Form",
  "Drawer",
];
const sizes = componentSizes.rows
  .filter((r) => FEATURED.includes(r.name))
  .map((r) => ({ name: r.name, kb: r.total / 1000 }))
  .sort((a, b) => a.kb - b.kb);

const BundleSize = () => {
  const tx = useTx();
  const max = Math.max(...sizes.map((s) => s.kb), 1);
  const shown = sizes;
  return (
    <section className="border-y border-line bg-sunken/60">
      <div className="mx-auto grid max-w-[80rem] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.3fr] lg:gap-20 lg:py-32">
        <Reveal>
          <Eyebrow>{tx("Tree-shakeable", "Tree-shake")}</Eyebrow>
          <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
            {tx("You ship what you import.", "Ашигласан компонент л багцад орно.")}
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-muted">
            {tx(
              "Every component is its own module with its own CSS. These budgets (minified + brotli) are checked on every commit, so they can't creep up unnoticed.",
              "Компонент бүр өөрийн CSS-тэй. Кодын өөрчлөлт бүрийн дараа файлуудыг шахаж, хэмжээ нь тогтоосон хязгаараас хэтэрсэн эсэхийг шалгадаг.",
            )}
          </p>
        </Reveal>
        <Reveal>
          <p className="mb-5 text-sm text-ink-muted">
            {tx(
              "Each component on its own, styles included, after Brotli compression.",
              "Компонент бүр дангаараа, загвараа оруулаад, Brotli-гаар шахсны дараа.",
            )}{" "}
            <Link href="/bundle-size" className="text-accent underline underline-offset-2">
              {tx(
                `All ${componentSizes.rows.length} exports`,
                `Бүх ${componentSizes.rows.length} export`,
              )}
            </Link>
          </p>
          <ul
            className="space-y-2.5"
            aria-label={tx("Size budget per component", "Компонент бүрийн хэмжээ")}
          >
            {shown.map((s) => (
              <li
                key={s.name}
                className="grid grid-cols-[7.5rem_1fr_3.5rem] items-center gap-3 text-sm"
              >
                <span className="truncate text-ink-muted">{s.name}</span>
                <span className="h-2 overflow-hidden rounded-full bg-line">
                  <span
                    className="bar block h-full rounded-full bg-accent"
                    style={{ width: `${(s.kb / max) * 100}%` }}
                  />
                </span>
                <span className="text-right font-mono text-xs tabular-nums text-ink">
                  {s.kb.toFixed(1)} kB
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal className="min-w-0 lg:col-span-2">
          <Compare />
        </Reveal>
      </div>
    </section>
  );
};

const LIBS = [
  ["sabled", "sabled"],
  ["antd", "antd"],
  ["mantine", "Mantine"],
  ["heroui", "HeroUI"],
  ["mui", "MUI"],
] as const;

type Row = { name: string; values: Record<string, number> };

/** One measurement per library and row; the smallest in each row is bold. */
const CompareTable = ({
  head,
  rows,
  unit,
  digits = 1,
}: {
  head: string;
  rows: Row[];
  unit: (n: number) => string;
  digits?: number;
}) => (
  <div className="overflow-x-auto rounded-xl border border-line bg-panel">
    <table className="w-full min-w-[34rem] border-collapse text-sm">
      <thead>
        <tr className="border-b border-line text-left">
          <th scope="col" className="px-4 py-3 font-medium text-ink-muted">
            {head}
          </th>
          {LIBS.map(([id, name]) => (
            <th
              key={id}
              scope="col"
              className={`px-4 py-3 text-right font-medium ${id === "sabled" ? "text-ink" : "text-ink-muted"}`}
            >
              {name}
              <span className="block font-mono text-xs font-normal text-ink-muted">
                {compare.versions[id]}
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const best = Math.min(...LIBS.map(([id]) => row.values[id] ?? Infinity));
          return (
            <tr key={row.name} className="border-b border-line last:border-0">
              <th scope="row" className="px-4 py-3 text-left font-medium text-ink">
                {row.name}
              </th>
              {LIBS.map(([id]) => {
                const v = row.values[id];
                return (
                  <td
                    key={id}
                    className={`px-4 py-3 text-right font-mono tabular-nums ${v === best ? "font-semibold text-ink" : "text-ink-muted"}`}
                  >
                    {v === undefined ? "–" : unit(v).replace("{n}", v.toFixed(digits))}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

const byRow = <T extends { lib: string }>(
  list: T[],
  key: (r: T) => string,
  value: (r: T) => number,
) => {
  const out = new Map<string, Record<string, number>>();
  for (const r of list) out.set(key(r), { ...out.get(key(r)), [r.lib]: value(r) });
  return out;
};

const Compare = () => {
  const tx = useTx();
  const label: Record<string, string> = {
    "Form page": tx("Form page", "Форм хуудас"),
    "Whole library": tx("Whole library", "Бүх сан"),
  };
  const sizes = [
    ...byRow(
      compare.rows,
      (r) => r.set,
      (r) => r.total / 1000,
    ),
  ].map(([name, values]) => ({ name: label[name] ?? name, values }));
  const mount = byRow(
    render.rows,
    (r) => r.scenario,
    (r) => r.mount,
  );
  const update = byRow(
    render.rows,
    (r) => r.scenario,
    (r) => r.update,
  );
  const copies = Object.fromEntries(render.rows.map((r) => [r.scenario, r.copies]));
  const what: Record<string, string> = { button: "Button", input: "Input", select: "Select" };
  const times = [...mount].flatMap(([name, values]) => [
    {
      name: tx(`${copies[name]} × ${what[name]}, mount`, `${copies[name]} × ${what[name]}, mount`),
      values,
    },
    {
      name: tx(
        `${copies[name]} × ${what[name]}, update`,
        `${copies[name]} × ${what[name]}, шинэчлэл`,
      ),
      values: update.get(name) ?? {},
    },
  ]);
  const big = tables.rows.filter((r) => r.rows === 100000);
  const tableRows = (
    [
      ["mount", tx("Mount, ms", "Mount, мс")],
      ["sort", tx("Sort by ID, ms", "ID-гаар эрэмбэлэх, мс")],
      ["page", tx("Next page, ms", "Дараагийн хуудас, мс")],
      ["heapMB", tx("Memory, MB", "Санах ой, MB")],
    ] as const
  ).map(([key, name]) => ({
    name,
    values: Object.fromEntries(big.map((r) => [r.lib, r[key]])),
  }));
  const ssrRows = (
    [
      ["serverMs", tx("Server render, ms", "Сервер дээр зурах, мс")],
      ["hydrateMs", tx("Hydrate, ms", "Hydrate, мс")],
    ] as const
  ).map(([key, name]) => ({
    name,
    values: Object.fromEntries(ssr.rows.map((r) => [r.lib, r[key]])),
  }));
  const mismatches = ssr.rows.reduce((sum, r) => sum + r.mismatches, 0);
  return (
    <div className="grid grid-cols-1 gap-10">
      <figure className="m-0">
        <figcaption className="mb-4 text-sm text-ink-muted">
          {tx(
            "The same job in each library, in kB after Brotli (JS + CSS, React excluded). Each library is set up the way its docs say.",
            "Ижил ажлыг сан бүрээр хийхэд гарах хэмжээ, Brotli-гаар шахсны дараах kB (JS + CSS, React-ийг хассан). Сан бүрийг өөрийнх нь docs-д заасан тохиргоогоор суулгасан.",
          )}
        </figcaption>
        <CompareTable head={tx("Import", "Импорт")} rows={sizes} unit={() => "{n}"} />
        <p className="mt-3 text-xs text-ink-muted">
          {tx(
            "antd and MUI keep styles inside their JS; Mantine and HeroUI load their full stylesheet.",
            "antd, MUI загвараа JS дотроо агуулдаг; Mantine, HeroUI бүтэн stylesheet-ээ ачаалдаг.",
          )}
        </p>
      </figure>
      <figure className="m-0">
        <figcaption className="mb-4 text-sm text-ink-muted">
          {tx(
            "Time to render many copies in one React commit, in milliseconds, layout included. Fresh Chromium page per run, React production build, median of 9 runs.",
            "Олон хуулбарыг нэг React commit-оор зурах хугацаа, миллисекундээр, layout-ыг оруулаад. Хэмжилт бүрт шинэ Chromium хуудас, React production build, 9 удаагийн медиан.",
          )}
        </figcaption>
        <CompareTable head={tx("Render", "Render")} rows={times} unit={() => "{n}"} />
      </figure>
      <figure className="m-0">
        <figcaption className="mb-4 text-sm text-ink-muted">
          {tx(
            "A data table over 100,000 rows, 50 a page, in each library's own paginated table (sabled DataTable, antd Table, MUI DataGrid; Mantine and HeroUI Table with Pagination). Memory is the JS heap the table adds after garbage collection.",
            "100,000 мөртэй өгөгдлийн хүснэгт, хуудсанд 50 мөр, сан бүрийн өөрийн хуудаслалттай хүснэгтээр (sabled DataTable, antd Table, MUI DataGrid; Mantine, HeroUI нь Table болон Pagination). Санах ой нь garbage collection-ий дараа хүснэгтийн нэмсэн JS heap.",
          )}
        </figcaption>
        <CompareTable
          head={tx("100,000 rows", "100,000 мөр")}
          rows={tableRows}
          unit={() => "{n}"}
        />
      </figure>
      <figure className="m-0">
        <figcaption className="mb-4 text-sm text-ink-muted">
          {tx(
            "A settings page of 100 Buttons, 50 Inputs and 20 Selects: renderToString in Node, then hydrateRoot in the browser until the page is interactive.",
            "100 Button, 50 Input, 20 Select-тэй тохиргооны хуудас: Node дээр renderToString, дараа нь браузерт hydrateRoot хийж хуудас ажиллах хүртэл.",
          )}
        </figcaption>
        <CompareTable head="SSR" rows={ssrRows} unit={() => "{n}"} />
        <p className="mt-3 text-xs text-ink-muted">
          {mismatches === 0
            ? tx(
                "No library had a hydration mismatch. MUI's HTML is the largest because Emotion writes a style tag next to each element; antd's is the smallest because its styles are not extracted on the server.",
                "Аль ч санд hydration-ийн зөрүү гараагүй. MUI-ийн HTML хамгийн том, учир нь Emotion элемент бүрийн хажууд style tag бичдэг; antd-ийнх хамгийн бага, учир нь загварыг сервер дээр гаргаж авдаггүй.",
              )
            : tx(
                `${mismatches} hydration mismatches were reported.`,
                `${mismatches} hydration-ийн зөрүү гарсан.`,
              )}
        </p>
      </figure>
      <p className="-mt-6 text-xs text-ink-muted">
        {tx(
          `Measured ${compare.measured} with npm run bench:compare. Lower is better; the best in each row is bold. Times depend on the machine, so compare columns rather than absolute numbers.`,
          `${compare.measured}-нд npm run bench:compare-аар хэмжсэн. Бага нь сайн; мөр бүрийн хамгийн сайн нь тод. Хугацаа компьютерээс хамаардаг тул баганыг хооронд нь харьцуулна уу.`,
        )}
      </p>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Principles                                                          */
/* ------------------------------------------------------------------ */

const Principles = () => {
  const tx = useTx();
  const items = [
    {
      k: "01",
      t: tx("Accessible by default", "Анхнаасаа хүртээмжтэй"),
      d: tx(
        "WAI-ARIA patterns, focus management and labels. Every page is checked with axe in light and dark mode.",
        "Компонентууд WAI-ARIA тэмдэглэгээтэй. Хуудас бүрийн хүртээмжийг цайвар, бараан горимд axe ашиглан шалгадаг.",
      ),
    },
    {
      k: "02",
      t: tx("Keyboard first", "Гараас удирдах боломжтой"),
      d: tx(
        "Arrow keys in menus, tabs and calendars, Escape to close, focus returns where it came from.",
        "Цэс, таб, хуанли дотор сумтай товчоор шилжинэ. Escape дарж цэсийг хаахад өмнөх товч руу буцна.",
      ),
    },
    {
      k: "03",
      t: tx("Feedback is one function", "Нэг дуудлагаар мэдэгдэл харуулна"),
      d: tx(
        "confirm(), message() and notification() work from any event handler, without state or JSX.",
        "Товч дарахад confirm(), message() эсвэл notification() дуудахад л хангалттай.",
      ),
    },
    {
      k: "04",
      t: tx("Typed and themeable", "TypeScript болон загварын тохиргоо"),
      d: tx(
        "Written in TypeScript. setTheme() changes colours, radius and font at runtime, for the page or one element.",
        "Санг TypeScript дээр бичсэн. setTheme() ашиглан хуудас бүхэлд нь эсвэл ганц элементийн өнгө, булангийн дугуйралт, үсгийн хэлбэрийг өөрчилж болно.",
      ),
    },
  ];
  return (
    <section className="mx-auto max-w-[80rem] px-5 py-24 sm:px-8 lg:py-32">
      <Reveal>
        <Eyebrow>{tx("Principles", "Зарчим")}</Eyebrow>
        <h2 className="mt-3 max-w-2xl text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
          {tx("Keyboard support, feedback and themes", "Гарын удирдлага, мэдэгдэл, загвар")}
        </h2>
      </Reveal>
      <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {items.map((i) => (
          <Reveal key={i.k} className="bg-canvas p-6 sm:p-8">
            <span className="font-mono text-xs text-accent-ink">{i.k}</span>
            <h3 className="mt-6 text-lg font-semibold tracking-tight text-ink">{i.t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{i.d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Closing call to action and footer                                   */
/* ------------------------------------------------------------------ */

/**
 * Nested focus rings: rounded outlines growing out from the call to action,
 * the way a focus-visible ring sits around a control. Corners soften as the
 * rings grow; now and then an accent ring travels outwards.
 */
const RINGS = Array.from({ length: 18 }, (_, i) => {
  const grow = i * 46;
  return { w: 380 + grow * 2, h: 132 + grow * 2, r: 66 + i * 30 };
});

const FocusRings = () => (
  <svg
    aria-hidden="true"
    className="focus-rings pointer-events-none absolute"
    viewBox="0 0 1600 900"
  >
    {RINGS.map(({ w, h, r }, i) => (
      <rect
        key={i}
        x={800 - w / 2}
        y={450 - h / 2}
        width={w}
        height={h}
        rx={Math.min(r, h / 2)}
        className={i % 4 === 3 ? "ring ring-strong" : "ring"}
      />
    ))}
    {[0, 1, 2].map((k) => (
      <rect
        key={`p${k}`}
        x={800 - RINGS[0].w / 2}
        y={450 - RINGS[0].h / 2}
        width={RINGS[0].w}
        height={RINGS[0].h}
        rx={RINGS[0].h / 2}
        className="ring-pulse"
        style={{ animationDelay: `${k * 2.4}s` }}
      />
    ))}
  </svg>
);

const Closing = () => {
  const tx = useTx();
  return (
    <section className="relative overflow-hidden border-t border-line">
      <FocusRings />
      <div className="relative mx-auto max-w-[80rem] px-5 py-28 text-center sm:px-8 lg:py-40">
        <h2 className="mx-auto max-w-[16ch] text-[clamp(2.6rem,7vw,6rem)] font-semibold leading-[0.95] tracking-[-0.055em] text-ink">
          {tx("Ship the interface. Skip the setup.", "Анхны компонентоо туршаад үзээрэй.")}
        </h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <InstallPill />
          <Link href="/installation" className={primaryCta}>
            {tx("Read the docs", "Заавар үзэх")}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  const tx = useTx();
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[80rem] flex-col gap-4 px-5 py-8 text-sm text-ink-faint sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="flex items-center gap-2.5">
          <SabledMark className="size-6" />
          sabled v{pkg.version} · {tx("MIT licensed", "MIT лиценз")}
        </p>
        <nav aria-label={tx("Footer", "Хуудасны доод цэс")} className="flex flex-wrap gap-5">
          <a href="/llms.txt" className="hover:text-ink">
            {tx("AI reference", "AI лавлах")}
          </a>
          <Link href="/docs" className="hover:text-ink">
            {tx("Docs", "Заавар")}
          </Link>
          <a href={REPO} className="hover:text-ink" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a
            href="https://www.npmjs.com/package/sabled"
            className="hover:text-ink"
            target="_blank"
            rel="noopener noreferrer"
          >
            npm
          </a>
        </nav>
      </div>
    </footer>
  );
};

export default function Landing() {
  const tx = useTx();
  return (
    <>
      <Showcase />
      <Marquee />
      <ZeroSetup />
      <section className="mx-auto max-w-[80rem] px-5 pb-16 sm:px-8">
        <h2 className="text-3xl font-semibold tracking-tight">
          {tx(
            "Which React component fits your project?",
            "Төсөлдөө ямар React компонент сонгох вэ?",
          )}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            [
              "/components/data-table",
              tx("Server-side data tables", "Серверээс унших хүснэгт"),
              tx(
                "Use DataTable when sorting or searching should request a new page from your API. For rows already in memory, start with Table.",
                "Хайх, эрэмбэлэх бүрд API-аас шинэ хуудас авах бол DataTable сонгоорой. Өгөгдөл бэлэн бол Table тохиромжтой.",
              ),
            ],
            [
              "/components/combobox",
              tx("Searchable form fields", "Хайлттай сонголт"),
              tx(
                "Choose Combobox to filter a long list as someone types. Use Select for a short list or a native mobile picker.",
                "Бичихэд урт жагсаалтыг шүүх бол Combobox ашиглаарай. Цөөн сонголттой эсвэл утасны өөрийн цэсийг ашиглах бол Select тохирно.",
              ),
            ],
            [
              "/components/line-chart",
              tx("Dashboard charts", "Хяналтын самбарын график"),
              tx(
                "Use LineChart to track a measure over time. For comparisons between categories, try BarChart.",
                "Хугацааны явцад үзүүлэлт хэрхэн өөрчлөгдөхийг LineChart-аар харуулаарай. Ангилал хооронд харьцуулах бол BarChart сонгоно.",
              ),
            ],
          ].map(([href, title, body]) => (
            <Link
              key={href}
              href={href}
              className="sb sb-press rounded-2xl border border-line p-6 hover:bg-sunken hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
            >
              <h3 className="text-lg font-semibold text-accent-ink">
                {title} <span aria-hidden>→</span>
              </h3>
              <p className="mt-3 leading-relaxed text-ink-muted">{body}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-[80rem] px-5 pb-20 sm:px-8">
        <Reveal>
          <Link
            href="/components/table#order-approval"
            className="group flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-line bg-sunken/60 p-6 hover:border-accent focus-visible:outline-accent motion-safe:transition-colors motion-safe:duration-300 sm:p-10"
          >
            <div>
              <Eyebrow>{tx("Business example", "Бизнесийн жишээ")}</Eyebrow>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                {tx("Order approval", "Захиалга батлах")}
              </h2>
              <p className="mt-2 text-ink-muted">
                {tx(
                  "Filter orders, confirm a decision and show the result.",
                  "Захиалга шүүж, батлаад үр дүнг харуулна.",
                )}
              </p>
            </div>
            <span className="font-medium text-accent-ink motion-safe:transition-transform motion-safe:group-hover:translate-x-1">
              {tx("Try it and copy the code", "Туршиж үзээд кодыг хуулах")} →
            </span>
          </Link>
        </Reveal>
      </section>
      <div className="mx-auto -mt-12 flex max-w-[80rem] flex-wrap gap-x-8 gap-y-3 px-5 pb-16 text-sm font-medium text-accent-ink sm:px-8">
        <Link className="hover:underline" href="/blocks">
          {tx(
            "Explore dashboard, sign-in and settings blocks",
            "Хяналтын самбар, нэвтрэх, тохиргооны загварууд",
          )}{" "}
          →
        </Link>
        <Link className="hover:underline" href="/theming">
          {tx("Build and export a theme", "Загвар үүсгэж татах")} →
        </Link>
      </div>
      <BundleSize />
      <Principles />
      <Closing />
      <Footer />
    </>
  );
}
