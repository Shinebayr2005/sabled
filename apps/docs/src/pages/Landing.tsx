// The front page: what sabled is, shown with the real components rather than
// pictures of them. Everything in the showcase is live and can be themed.
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Alert,
  Avatar,
  AvatarGroup,
  Button,
  Calendar,
  Chip,
  Input,
  Progress,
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
import { Link } from "../components/Link";
import { CheckIcon, CopyIcon } from "../components/icons";
import { pages, REPO } from "../nav";
import { useTx } from "../i18n";

const INSTALL = "npm i sabled";
const componentPages = pages.filter((p) => p.path.startsWith("/components/"));

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

const Eyebrow = ({ children }: { children: ReactNode }) => (
  <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-ink-faint">{children}</p>
);

/** `npm i sabled` with a copy button. */
const InstallPill = ({ className = "" }: { className?: string }) => {
  const tx = useTx();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard?.writeText(INSTALL).catch(() => {});
        setCopied(true);
      }}
      aria-label={copied ? tx("Copied", "Хуулсан") : tx(`Copy “${INSTALL}”`, `“${INSTALL}” хуулах`)}
      className={`group inline-flex h-12 items-center gap-3 rounded-full border border-line bg-panel/80 pl-5 pr-2 font-mono text-sm text-ink backdrop-blur transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
    >
      <span className="text-ink-faint">$</span>
      {INSTALL}
      <span className="inline-flex size-8 items-center justify-center rounded-full bg-sunken text-ink-muted transition-colors group-hover:text-ink">
        {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
      </span>
    </button>
  );
};

const primaryCta =
  "inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-canvas transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0";
const ghostCta =
  "inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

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
/* Hero                                                                */
/* ------------------------------------------------------------------ */

/**
 * The last word arrives as unstyled HTML (serif, blue, underlined) and then
 * styles itself, which is the whole pitch in one animation.
 */
const SelfStyling = ({ children }: { children: string }) => (
  <span className="self-style relative inline-block">
    {/* drawn by CSS (::before), so the word is in the text only once */}
    <span aria-hidden="true" className="self-style-raw" data-text={children} />
    <span className="self-style-done">{children}</span>
  </span>
);

/** A few live components floating beside the headline (wide screens only). */
const HeroCluster = () => {
  const tx = useTx();
  return (
    <div
      aria-hidden="true"
      inert
      className="hero-cluster pointer-events-none absolute right-8 top-[19rem] hidden w-[22rem] xl:block"
    >
      <div className="float-a rounded-2xl border border-line bg-panel/90 p-3 shadow-2xl shadow-black/20 backdrop-blur">
        <Alert
          color="success"
          variant="flat"
          title={tx("Deployed to production", "Production руу гарлаа")}
          description={tx("Build 1.4.2 is live.", "1.4.2 build ажиллаж байна.")}
        />
      </div>
      <div className="float-b ml-16 mt-4 flex items-center gap-3 rounded-2xl border border-line bg-panel/90 p-4 shadow-2xl shadow-black/20 backdrop-blur">
        <Progress aria-label="Upload" value={72} color="primary" size="sm" className="flex-1" />
        <span className="font-mono text-xs text-ink-muted">72%</span>
      </div>
      <div className="float-c mt-4 flex gap-2 rounded-2xl border border-line bg-panel/90 p-3 shadow-2xl shadow-black/20 backdrop-blur">
        <Chip color="primary" variant="flat" size="sm">
          {tx("accessible", "хүртээмжтэй")}
        </Chip>
        <Chip color="secondary" variant="flat" size="sm">
          {tx("typed", "төрөлжсөн")}
        </Chip>
        <Chip variant="outlined" size="sm">
          ~6 kB
        </Chip>
      </div>
    </div>
  );
};

const Hero = () => {
  const tx = useTx();
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="landing-grid pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="landing-glow pointer-events-none absolute inset-x-0 top-0 h-[40rem]"
      />
      <div className="relative mx-auto max-w-[80rem] px-5 pb-16 pt-16 sm:px-8 sm:pt-24 lg:pb-24 lg:pt-32">
        <HeroCluster />
        <Link
          href="/installation"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/70 py-1 pl-1 pr-3 text-xs text-ink-muted backdrop-blur transition-colors hover:border-line-strong hover:text-ink"
        >
          <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-[0.68rem] font-semibold text-canvas">
            v{pkg.version}
          </span>
          {tx(
            `${componentPages.length} components, no provider`,
            `${componentPages.length} компонент, provider-гүй`,
          )}
          <span aria-hidden="true">→</span>
        </Link>

        <h1 className="mt-8 max-w-[14ch] text-[clamp(2.9rem,9vw,7.6rem)] font-semibold leading-[0.92] tracking-[-0.055em] text-ink">
          {tx("React components that style ", "Өөрсдийгөө ")}
          <SelfStyling>{tx("themselves.", "загварчилдаг")}</SelfStyling>
          {tx("", " React компонентууд.")}
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,34rem)_1fr] lg:items-end">
          <p className="text-lg leading-relaxed text-ink-muted sm:text-xl">
            {tx(
              "No provider. No CSS import. No setup. Import a component and it brings its own styles, keyboard support and dark mode.",
              "Provider, CSS import, тохиргоо хэрэггүй. Компонентоо импортлоход л загвар, гарын удирдлага, бараан горимоо өөрөө авчирна.",
            )}
          </p>
          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <InstallPill />
            <Link href="/installation" className={primaryCta}>
              {tx("Get started", "Эхлэх")}
              <span aria-hidden="true">→</span>
            </Link>
            <Link href="/components/button" className={ghostCta}>
              {tx("Browse components", "Компонентууд")}
            </Link>
          </div>
        </div>
      </div>
    </section>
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
    className={`relative flex flex-col gap-4 rounded-2xl border border-line bg-panel p-5 sm:p-6 ${className}`}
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
        "Нэг await, dialog-д state ч JSX ч хэрэггүй.",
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
          <Eyebrow>{tx("Live, not a screenshot", "Зураг биш, жинхэнэ компонент")}</Eyebrow>
          <h2
            id="showcase-title"
            className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl"
          >
            {tx("Theme it with one call.", "Нэг дуудлагаар theme солих.")}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <div
            role="radiogroup"
            aria-label={tx("Accent colour", "Үндсэн өнгө")}
            className="flex gap-2"
          >
            {ACCENTS.map((a) => (
              <button
                key={a.value}
                type="button"
                role="radio"
                aria-checked={accent === a.value}
                aria-label={a.name}
                onClick={() => setAccent(a.value)}
                className="size-7 rounded-full ring-offset-2 ring-offset-canvas transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent aria-checked:ring-2 aria-checked:ring-ink motion-reduce:transition-none"
                style={{ background: a.value }}
              />
            ))}
          </div>
          <div
            role="radiogroup"
            aria-label={tx("Corner radius", "Булангийн радиус")}
            className="flex rounded-full border border-line p-1"
          >
            {RADII.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={radius === r}
                onClick={() => setRadius(r)}
                className="rounded-full px-3 py-1 font-mono text-xs text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent aria-checked:bg-ink aria-checked:text-canvas"
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-4 font-mono text-xs text-ink-faint">
        setTheme({"{"} primary: <span className="text-ink">"{accent}"</span>, radius:{" "}
        <span className="text-ink">"{radius}"</span> {"}"})
      </p>

      <div ref={ref} className="mt-8 grid gap-4 md:grid-cols-6">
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
          <div className="flex flex-1 items-center justify-center">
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
  const names = componentPages.map((p) => p.title);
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
    <div className="marquee relative mt-24 flex overflow-hidden border-y border-line py-6">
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
      <Reveal className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <Eyebrow>{tx("The whole setup", "Бүх тохиргоо")}</Eyebrow>
          <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
            {tx("Install. Import. Done.", "Суулга. Импортло. Боллоо.")}
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-muted">
            {tx(
              "Each component injects only its own stylesheet the first time it renders. Your page's CSS still wins, and server rendering just works.",
              "Компонент бүр анх зурагдахдаа зөвхөн өөрийн загварыг оруулна. Таны хуудасны CSS давамгайлсаар, server rendering ч шууд ажиллана.",
            )}
          </p>
          <div className="mt-12 grid grid-cols-3 gap-6">
            <Stat value="0" label={tx("providers", "provider")} />
            <Stat value="0" label={tx("CSS imports", "CSS import")} />
            <Stat value="1" label={tx("line to import", "мөр импорт")} />
          </div>
        </div>
        <div className="relative">
          <div aria-hidden="true" className="landing-glow-sm absolute -inset-6 rounded-[2rem]" />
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
                {tx("No <Provider>, no styles.css", "<Provider> ч, styles.css ч алга")}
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

type Budget = { name: string; limit: string };

const sizes = ((pkg as unknown as { "size-limit": Budget[] })["size-limit"] ?? [])
  .filter((b) => b.name.endsWith(" only"))
  .map((b) => ({
    name: b.name.replace(/ only$/, ""),
    kb: parseFloat(b.limit) / (/\bB$/.test(b.limit) && !/kB$/.test(b.limit) ? 1000 : 1),
  }))
  .sort((a, b) => a.kb - b.kb);

const BundleSize = () => {
  const tx = useTx();
  const max = Math.max(...sizes.map((s) => s.kb), 1);
  const shown = sizes.slice(0, 14);
  return (
    <section className="border-y border-line bg-sunken/60">
      <div className="mx-auto grid max-w-[80rem] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.3fr] lg:gap-20 lg:py-32">
        <Reveal>
          <Eyebrow>{tx("Tree-shakeable", "Tree-shake")}</Eyebrow>
          <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
            {tx("You ship what you import.", "Импортолсноо л илгээнэ.")}
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-muted">
            {tx(
              "Every component is its own module with its own CSS. These budgets (minified + brotli) are checked on every commit, so they can't creep up unnoticed.",
              "Компонент бүр өөрийн CSS-тэй тусдаа модуль. Эдгээр хязгаарыг (minify + brotli) commit бүрт шалгадаг тул мэдэгдэлгүй томрохгүй.",
            )}
          </p>
        </Reveal>
        <Reveal>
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
      </div>
    </section>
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
        "WAI-ARIA загвар, focus удирдлага, label. Хуудас бүрийг цайвар, бараан горимд axe-ээр шалгадаг.",
      ),
    },
    {
      k: "02",
      t: tx("Keyboard first", "Гарын товчлуур тэргүүнд"),
      d: tx(
        "Arrow keys in menus, tabs and calendars, Escape to close, focus returns where it came from.",
        "Цэс, таб, календарт сумтай товч, Escape-ээр хаах, focus буцаад ирсэн газраа очно.",
      ),
    },
    {
      k: "03",
      t: tx("Feedback is one function", "Мэдэгдэл нэг функц"),
      d: tx(
        "confirm(), message() and notification() work from any event handler, without state or JSX.",
        "confirm(), message(), notification() ямар ч event handler-оос state, JSX-гүй ажиллана.",
      ),
    },
    {
      k: "04",
      t: tx("Typed and themeable", "Төрөлжсөн, theme-тэй"),
      d: tx(
        "Written in TypeScript. setTheme() changes colours, radius and font at runtime, for the page or one element.",
        "TypeScript-ээр бичигдсэн. setTheme() өнгө, радиус, фонтыг ажиллаж байхад нь хуудас эсвэл нэг элементэд солино.",
      ),
    },
  ];
  return (
    <section className="mx-auto max-w-[80rem] px-5 py-24 sm:px-8 lg:py-32">
      <Reveal>
        <Eyebrow>{tx("Principles", "Зарчим")}</Eyebrow>
        <h2 className="mt-3 max-w-2xl text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
          {tx("The boring parts, done properly.", "Уйтгартай хэсгүүдийг зөв хийсэн.")}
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

const Closing = () => {
  const tx = useTx();
  return (
    <section className="relative overflow-hidden border-t border-line">
      <div aria-hidden="true" className="landing-grid pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-[80rem] px-5 py-28 text-center sm:px-8 lg:py-40">
        <h2 className="mx-auto max-w-[16ch] text-[clamp(2.6rem,7vw,6rem)] font-semibold leading-[0.95] tracking-[-0.055em] text-ink">
          {tx("Ship the interface. Skip the setup.", "Интерфейсээ гарга. Тохиргоог алгас.")}
        </h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <InstallPill />
          <Link href="/installation" className={primaryCta}>
            {tx("Read the docs", "Баримт бичиг унших")}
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
        <p>
          sabled v{pkg.version} · {tx("MIT licensed", "MIT лиценз")}
        </p>
        <nav aria-label={tx("Footer", "Хөл")} className="flex gap-5">
          <Link href="/docs" className="hover:text-ink">
            {tx("Docs", "Баримт")}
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
  return (
    <>
      <Hero />
      <Showcase />
      <Marquee />
      <ZeroSetup />
      <BundleSize />
      <Principles />
      <Closing />
      <Footer />
    </>
  );
}
