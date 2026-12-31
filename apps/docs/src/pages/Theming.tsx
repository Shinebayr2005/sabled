import { useEffect, useMemo, useRef, useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  ColorInput,
  FileButton,
  Input,
  Progress,
  resetTheme,
  SegmentedControl,
  setTheme,
  Switch,
  themeVariables,
  type ThemeOptions,
  type ThemeMode,
  type ThemePreset,
  type ThemeRadius,
} from "sabled";
import { CodeBlock } from "../components/Code";
import { Preview } from "../components/Preview";
import { Section } from "../components/Section";
import { useTx } from "../i18n";
import PageLanguage from "../integrations/PageLanguage";
import pageLanguageCode from "../integrations/PageLanguage.tsx?raw";

/** sabled's default theme colours (packages/sabled/scripts/gen-tokens.mjs). */
const DEFAULTS = {
  primary: "#4f46e5",
  secondary: "#db2777",
  success: "#15803d",
  warning: "#f59e0b",
  danger: "#dc2626",
  info: "#0e7490",
};
type Colors = typeof DEFAULTS;

/** Starting palettes for the builder: the light side of each built-in preset. */
const PRESETS: { name: string; colors: Colors }[] = [
  { name: "Default", colors: DEFAULTS },
  { name: "Rose", colors: { ...DEFAULTS, primary: "#e11d48", secondary: "#7c3aed" } },
  { name: "Emerald", colors: { ...DEFAULTS, primary: "#047857", secondary: "#0e7490" } },
  { name: "Mono", colors: { ...DEFAULTS, primary: "#18181b", secondary: "#52525b" } },
];

const THEME_PRESETS: { value: ThemePreset | "default"; name: string; swatch: string }[] = [
  { value: "default", name: "Default", swatch: DEFAULTS.primary },
  { value: "rose", name: "Rose", swatch: "#e11d48" },
  { value: "emerald", name: "Emerald", swatch: "#047857" },
  { value: "mono", name: "Mono", swatch: "#18181b" },
];

/** One preview panel, themed on its own element so the docs stay as they are. */
const PresetPanel = ({ preset, mode }: { preset: ThemePreset | "default"; mode: ThemeMode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const tx = useTx();
  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    setTheme(preset === "default" ? { mode, target } : { preset, mode, target });
    return () => resetTheme(target);
  }, [preset, mode]);
  return (
    <div
      ref={ref}
      data-testid={`preset-${mode}`}
      className="min-w-0 space-y-4 rounded-xl border border-line p-5 motion-safe:transition-colors motion-safe:duration-200"
      style={{ background: "var(--color-background)", color: "var(--color-foreground)" }}
    >
      <p className="text-xs font-medium uppercase tracking-wider opacity-70">
        {mode === "light" ? tx("Light", "Цайвар") : tx("Dark", "Бараан")}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button color="primary">{tx("Save", "Хадгалах")}</Button>
        <Button color="secondary" variant="flat">
          {tx("Share", "Хуваалцах")}
        </Button>
        <Button variant="outlined">{tx("Cancel", "Болих")}</Button>
      </div>
      <Input
        label={tx(`Email (${mode})`, `И-мэйл (${mode})`)}
        placeholder="you@example.com"
        size="sm"
      />
      <div className="flex flex-wrap items-center gap-4">
        <Checkbox label={tx(`Remember (${mode})`, `Сануулах (${mode})`)} defaultChecked />
        <Switch defaultChecked>{tx(`Alerts (${mode})`, `Мэдэгдэл (${mode})`)}</Switch>
        <Badge content="3" color="danger">
          <Avatar name="Jane Doe" color="primary" size="sm" />
        </Badge>
      </div>
      <Progress
        value={65}
        color="primary"
        size="sm"
        label={tx(`Storage (${mode})`, `Багтаамж (${mode})`)}
        showValueLabel
      />
    </div>
  );
};

const Presets = () => {
  const tx = useTx();
  const [preset, setPreset] = useState<ThemePreset | "default">("default");
  const call =
    preset === "default"
      ? `import { resetTheme } from "sabled";\n\nresetTheme(); // the default theme`
      : `import { setTheme } from "sabled";\n\nsetTheme({ preset: "${preset}" });\n\n// Combine with other options; they win over the preset.\nsetTheme({ preset: "${preset}", radius: "none", mode: "dark" });`;
  return (
    <Section title="Presets">
      <p className="text-ink-muted mb-4">
        {tx(
          "Three ready-made themes, each with a full colour scale and its own light and dark fills. Pick one with a single call.",
          "Бүтэн өнгөний scale, цайвар болон бараан горимын өөрийн өнгөтэй гурван бэлэн загвар. Нэг мөр кодоор сонгоно.",
        )}
      </p>
      <SegmentedControl
        aria-label={tx("Theme preset", "Бэлэн загвар")}
        className="mb-4"
        value={preset}
        onValueChange={(value) => setPreset(value as ThemePreset | "default")}
        options={THEME_PRESETS.map((p) => ({
          value: p.value,
          label: (
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-3 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                style={{ background: p.swatch }}
              />
              {p.name}
            </span>
          ),
        }))}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <PresetPanel preset={preset} mode="light" />
        <PresetPanel preset={preset} mode="dark" />
      </div>
      <div className="mt-4">
        <CodeBlock code={call} />
      </div>
    </Section>
  );
};

const FONTS = { System: "", Serif: "Georgia, serif", Mono: "ui-monospace, monospace" };
const RADII: ThemeRadius[] = ["none", "sm", "md", "lg"];

function contrast(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const c = parseInt(hex.slice(start, start + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
  return { white: 1.05 / light, black: light / 0.05 };
}
function foregroundFor(colors: Colors) {
  return Object.fromEntries(
    Object.entries(colors).map(([key, hex]) => {
      const { white, black } = contrast(hex);
      return [key, white > black ? "#ffffff" : "#000000"];
    }),
  );
}

const scales = {
  spacing: ["0.1875rem", "0.25rem", "0.3125rem"],
  fontSize: ["0.875rem", "1rem", "1.125rem"],
  density: ["compact", "regular", "comfortable"],
  borderWidth: ["0px", "", "2px"],
  shadow: ["0 0 transparent", "", "0 8px 24px rgb(0 0 0 / 18%)"],
} as const;
type Scale = keyof typeof scales;
const keys = Object.keys(scales) as Scale[];
type Settings = Record<Scale, number>;
const initial: Settings = { spacing: 1, fontSize: 1, density: 1, borderWidth: 1, shadow: 1 };
function scaleOptions(settings: Settings): ThemeOptions {
  return Object.fromEntries(
    keys.filter((key) => settings[key] !== 1).map((key) => [key, scales[key][settings[key]]]),
  );
}

const Theming = () => {
  const [settings, setSettings] = useState(initial);
  const [invalid, setInvalid] = useState(false);
  async function loadTheme([file]: File[]) {
    try {
      if (file.size > 16384) throw Error();
      const {
        mode,
        radius,
        fontFamily = "",
        autoContrast = false,
        settings: imported = initial,
        ...palette
      } = JSON.parse(await file.text());
      if (!("info" in palette)) palette.info = DEFAULTS.info;
      if (
        !imported ||
        Object.keys(imported).length !== keys.length ||
        keys.some((key) => ![0, 1, 2].includes(imported[key])) ||
        typeof autoContrast !== "boolean" ||
        !Object.values(FONTS).includes(fontFamily) ||
        !["dark", "light"].includes(mode) ||
        !RADII.includes(radius) ||
        Object.keys(palette).length !== Object.keys(DEFAULTS).length ||
        Object.keys(DEFAULTS).some(
          (key) => typeof palette[key] !== "string" || !/^#[a-f0-9]{6}$/i.test(palette[key]),
        )
      )
        throw Error();
      setSettings(imported);
      setColors(palette as Colors);
      setRadius(radius);
      setMode(mode);
      setFontFamily(fontFamily);
      setAutoContrast(autoContrast);
      setInvalid(false);
    } catch {
      setInvalid(true);
    }
  }
  const previewRef = useRef<HTMLDivElement>(null);
  const [colors, setColors] = useState<Colors>(DEFAULTS);
  const [radius, setRadius] = useState<ThemeRadius>("md");
  const [mode, setMode] = useState<ThemeMode>("light");

  const [fontFamily, setFontFamily] = useState("");
  const [autoContrast, setAutoContrast] = useState(false);

  const options = useMemo(
    () => ({
      ...colors,
      radius,
      mode,
      ...(fontFamily && { fontFamily }),
      ...(autoContrast && { foreground: foregroundFor(colors) }),
      ...scaleOptions(settings),
    }),
    [colors, radius, mode, fontFamily, autoContrast, settings],
  );
  // Theme only the preview box, so the docs themselves stay unchanged.
  useEffect(() => {
    const target = previewRef.current;
    if (!target) return;
    setTheme({ ...options, target });
    return () => resetTheme(target);
  }, [options]);

  const code = `import { setTheme } from "sabled";\n\nsetTheme(${JSON.stringify(options, null, 2)});`;
  const css = `/* Set <html data-theme="${mode}">. */
:root {
  color-scheme: ${mode};
${Object.entries(themeVariables(options))
  .map(([key, value]) => `  ${key}: ${value};`)
  .join("\n")}
}`;
  const tx = useTx();
  const labels = {
    spacing: [tx("Spacing", "Зай"), "3px", "4px", "5px"],
    fontSize: [tx("Type size", "Үсгийн хэмжээ"), "14px", "16px", "18px"],
    density: [
      tx("Density", "Нягтрал"),
      tx("Compact", "Нягт"),
      tx("Regular", "Хэвийн"),
      tx("Roomy", "Сийрэг"),
    ],
    borderWidth: [tx("Border", "Хүрээ"), "0px", tx("Default", "Үндсэн"), "2px"],
    shadow: [tx("Shadow", "Сүүдэр"), tx("Off", "Үгүй"), tx("Default", "Үндсэн"), tx("Deep", "Гүн")],
  };
  return (
    <div>
      <Presets />
      <Section title="Theme builder">
        <p className="mb-4 text-ink-muted">
          {tx(
            "Change anything and copy the code below it, or download the theme. The JSON file opens here again.",
            "Хүссэнээ өөрчлөөд доорх кодыг хуулах эсвэл theme-ээ татаж авна. JSON файлыг энд буцаан нээж болно.",
          )}
        </p>
        <div className="grid gap-6 md:grid-cols-[260px_1fr]">
          <div className="space-y-5">
            <div>
              <p className="text-sm font-medium text-ink mb-2">{tx("Presets", "Бэлэн загвар")}</p>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <Button
                    key={p.name}
                    size="sm"
                    aria-pressed={Object.keys(DEFAULTS).every(
                      (key) => colors[key as keyof Colors] === p.colors[key as keyof Colors],
                    )}
                    variant="outlined"
                    onClick={() => setColors(p.colors)}
                  >
                    {p.name}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">{tx("Colors", "Өнгө")}</p>
              {(Object.keys(colors) as (keyof Colors)[]).map((key) => (
                <ColorInput
                  key={key}
                  label={key.charAt(0).toUpperCase() + key.slice(1)}
                  size="sm"
                  value={colors[key]}
                  swatches={PRESETS.map((preset) => preset.colors[key])}
                  onValueChange={(hex) => {
                    if (hex) setColors((current) => ({ ...current, [key]: hex }));
                  }}
                />
              ))}
            </div>

            <div>
              <p className="text-sm font-medium text-ink mb-2">
                {tx("Radius", "Булангийн дугуйралт")}
              </p>
              <div className="flex gap-2">
                {RADII.map((r) => (
                  <Button
                    key={r}
                    size="sm"
                    variant={radius === r ? "solid" : "flat"}
                    color={radius === r ? "primary" : "default"}
                    aria-pressed={radius === r}
                    onClick={() => setRadius(r)}
                  >
                    {r}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-ink mb-2">{tx("Mode", "Горим")}</p>
              <div className="flex gap-2">
                {(["light", "dark"] as const).map((m) => (
                  <Button
                    key={m}
                    size="sm"
                    variant={mode === m ? "solid" : "flat"}
                    color={mode === m ? "primary" : "default"}
                    aria-pressed={mode === m}
                    onClick={() => setMode(m)}
                  >
                    {m}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-ink mb-2">{tx("Typeface", "Үсгийн хэв")}</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(FONTS).map(([name, value]) => (
                  <Button
                    key={name}
                    size="sm"
                    aria-pressed={fontFamily === value}
                    variant={fontFamily === value ? "solid" : "flat"}
                    color={fontFamily === value ? "primary" : "default"}
                    onClick={() => setFontFamily(value)}
                  >
                    {name === "Mono" ? "Monospace" : name}
                  </Button>
                ))}
              </div>
            </div>
            {keys.map((key) => (
              <div role="group" aria-label={labels[key][0]} key={key}>
                <p className="text-sm font-medium text-ink mb-2">{labels[key][0]}</p>
                <div className="flex flex-wrap gap-2">
                  {labels[key].slice(1).map((label, i) => (
                    <Button
                      key={label}
                      size="sm"
                      aria-pressed={settings[key] === i}
                      color={settings[key] === i ? "primary" : "default"}
                      variant={settings[key] === i ? "solid" : "flat"}
                      onClick={() => setSettings((current) => ({ ...current, [key]: i }))}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
            <Checkbox
              label={tx(
                "Auto contrast for solid fills",
                "Дэвсгэрт тааруулж бичвэрийн өнгийг сонгох",
              )}
              checked={autoContrast}
              onValueChange={setAutoContrast}
            />
          </div>

          <div
            ref={previewRef}
            data-testid="theme-preview"
            className="self-start min-w-0 rounded-xl border border-line p-6 space-y-5 md:sticky md:top-20"
            style={{ background: "var(--color-background)", color: "var(--color-foreground)" }}
          >
            <div className="flex flex-wrap gap-2">
              <Button color="primary">Primary</Button>
              <Button color="secondary">Secondary</Button>
              <Button color="success" variant="flat">
                Success
              </Button>
              <Button color="warning" variant="outlined">
                Warning
              </Button>
              <Button color="danger" variant="shadow">
                Danger
              </Button>
              <span
                className="rounded-md px-3 py-2 text-sm"
                style={{ background: "var(--color-info)", color: "var(--color-info-foreground)" }}
              >
                Info
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Email" placeholder="you@example.com" />
              <Input label="Name" variant="outlined" color="primary" placeholder="Jane" />
            </div>
            <div className="flex items-center gap-5">
              <Checkbox label="Remember me" defaultChecked />
              <Badge content="3" color="danger">
                <Avatar name="Jane Doe" color="primary" />
              </Badge>
              <Avatar name="Bo Li" color="secondary" bordered />
            </div>
            <Card variant="shadow" shadow="md" title={tx("Account", "Бүртгэл")}>
              <Progress value={65} color="primary" label="Progress" showValueLabel />
            </Card>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex flex-wrap gap-3 text-xs mb-3">
            {Object.entries(colors).map(([name, hex]) => {
              const { white, black } = contrast(hex);
              return (
                <span
                  key={name}
                  style={{ background: hex, color: white > black ? "white" : "black", padding: 6 }}
                >
                  {name} {Math.max(white, black).toFixed(2)}:1
                </span>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            {invalid && (
              <span role="alert">{tx("Invalid theme JSON", "JSON загвар буруу байна")}</span>
            )}
            <FileButton accept=".json,application/json" onChange={loadTheme}>
              <Button size="sm">{tx("Import JSON", "JSON оруулах")}</Button>
            </FileButton>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setInvalid(false);
                setSettings(initial);
                setColors(DEFAULTS);
                setRadius("md");
                setMode("light");
                setFontFamily("");
                setAutoContrast(false);
              }}
            >
              {tx("Reset theme", "Анхны загварыг сэргээх")}
            </Button>
            <a
              className="rounded-lg border border-line px-3 py-2 text-sm text-accent-ink motion-safe:transition-[background-color,transform] hover:bg-sunken focus-visible:bg-sunken motion-safe:active:scale-95"
              download="sabled-theme.json"
              href={
                "data:application/json;charset=utf-8," +
                encodeURIComponent(
                  JSON.stringify(
                    { ...colors, radius, mode, fontFamily, autoContrast, settings },
                    null,
                    2,
                  ),
                )
              }
            >
              {tx("Download JSON", "JSON татах")}
            </a>
            <a
              className="rounded-lg bg-ink px-3 py-2 text-sm text-canvas motion-safe:transition-[opacity,transform] hover:opacity-85 focus-visible:opacity-85 motion-safe:active:scale-95"
              download="sabled-theme.css"
              href={"data:text/css;charset=utf-8," + encodeURIComponent(css)}
            >
              {tx("Download CSS", "CSS татах")}
            </a>
            <a
              className="rounded-lg bg-ink px-3 py-2 text-sm text-canvas motion-safe:transition-[opacity,transform] hover:opacity-85 focus-visible:opacity-85 motion-safe:active:scale-95"
              download="sabled-theme.ts"
              href={"data:text/plain;charset=utf-8," + encodeURIComponent(code)}
            >
              {tx("Download TypeScript", "TypeScript татах")}
            </a>
          </div>
          <CodeBlock code={code} />
        </div>
      </Section>

      <Section title="Dark mode">
        <p className="text-ink-muted mb-4">
          {tx(
            <>
              Dark mode is opt-in. Add <code>class="dark"</code> (or <code>data-theme="dark"</code>)
              to <code>&lt;html&gt;</code> or any container, or call <code>setTheme</code>.
            </>,
            <>
              Бараан горимыг идэвхжүүлэхийн тулд <code>&lt;html&gt;</code> эсвэл сонгосон элементдээ{" "}
              <code>class="dark"</code> (эсвэл <code>data-theme="dark"</code>) нэмэх, эсвэл{" "}
              <code>setTheme</code> дуудна.
            </>,
          )}
        </p>
        <CodeBlock
          code={`setTheme({ mode: "dark" });              // whole page
setTheme({ mode: "dark", target: panel }); // just one element
resetTheme();                              // back to the defaults`}
        />
      </Section>

      <Section title="With CSS only">
        <p className="text-ink-muted mb-4">
          {tx(
            "Every color is a CSS variable, and its 50–900 shades are derived from it. Override them in your own stylesheet; it wins over sabled's defaults.",
            "Үндсэн өнгө бүрийг CSS хувьсагчаар заана. Тэр өнгөнөөс 50–900 хүртэлх туяаг автоматаар үүсгэнэ. Өөрийн CSS файлд хувьсагчийн утгыг өөрчилж болно.",
          )}
        </p>
        <CodeBlock
          language="css"
          code={`:root {
  --color-primary: #3cd763;
  --color-danger: #e5484d;
  --sb-font-family: "Inter", sans-serif;
}`}
        />
      </Section>

      <Section title="Style the inner parts">
        <p className="text-ink-muted mb-4">
          {tx(
            <>
              <code>className</code> styles a component&apos;s main element. To style its inner
              parts, use the same slot names in <code>classNames</code> for classes and
              <code> styles</code> for inline React styles.
            </>,
            <>
              Үндсэн элементийн загварыг <code>className</code> ашиглан өөрчилнө. Доторх хэсэг бүрд
              класс өгөхдөө <code>classNames</code>, шууд загвар өгөхдөө <code>styles</code>{" "}
              ашиглана. Хоёуланд нь хэсгийн нэр ижил байна.
            </>,
          )}
        </p>
        <Preview className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Username"
            styles={{ label: { letterSpacing: "0.08em" } }}
            placeholder="jane"
            classNames={{
              label: "uppercase tracking-wider text-xs",
              input: "font-mono",
              helper: "italic",
            }}
            description="Monospace input, uppercase label"
          />
          <Card
            header="Card header"
            footer="Footer"
            classNames={{ header: "font-semibold", body: "text-sm", footer: "text-right text-xs" }}
          >
            Each part of the card takes its own classes.
          </Card>
        </Preview>
        <div className="mt-4">
          <CodeBlock
            code={`<Input
  label="Username"
  classNames={{
    label: "uppercase tracking-wider text-xs",
    input: "font-mono",
    helper: "italic",
  }}
/>

<Card classNames={{ header: "font-semibold" }} styles={{ footer: { textAlign: "right" } }} />`}
          />
        </div>
        <p className="text-ink-muted mt-4 text-sm">
          {tx(
            "Look for classNames and styles in the component API table. Your editor suggests supported slot names.",
            "Компонент бүрийн аль хэсгийг classNames ашиглан өөрчилж болохыг API хүснэгтээс харна уу. Код бичих үед засварлагч эдгээр нэрийг санал болгоно.",
          )}
        </p>
      </Section>

      <Section title="Your own defaults and variants">
        <p className="text-ink-muted mb-4">
          {tx(
            "Define it once, outside render. A prop on the element wins over the variant, and the variant over the defaults.",
            "Render функцийн гадна нэг удаа үүсгэнэ. Элемент дээр өгсөн prop хувилбараас, хувилбар нь үндсэн тохиргооноос давуу.",
          )}
        </p>
        <CodeBlock
          code={`import { Button, createComponent } from "sabled";

const Action = createComponent(Button, {
  defaults: { size: "sm", radius: "lg" },
  variants: {
    checkout: { color: "primary", variant: "shadow" },
    remove: { color: "danger", variant: "outlined" },
  },
});

<Action customVariant="checkout" size="lg">Pay</Action>`}
        />
      </Section>

      <Section title="Language">
        <p className="text-ink-muted">
          {tx(
            "One call puts every built-in text, screen reader name, date and number in your language. Mongolian is included.",
            "Нэг дуудлага бүх дотоод текст, screen reader-ийн нэр, огноо, тоог таны хэл рүү шилжүүлнэ. Монгол хэл багтсан.",
          )}
        </p>
        <CodeBlock
          code={`import { setLocale } from "sabled";
import { mn } from "sabled/locales";

setLocale(mn); // once, next to the root`}
        />
        <Preview code={pageLanguageCode}>
          <PageLanguage />
        </Preview>
        <p className="text-ink-muted">
          {tx(
            "For another language, write the texts by their English original; TypeScript lists them all. What you leave out stays English.",
            "Өөр хэлэнд текстээ англи эхээр нь бичнэ; TypeScript бүгдийг жагсаана. Орхисон нь англиараа үлдэнэ.",
          )}
        </p>
        <CodeBlock
          code={`import { setLocale, type Locale } from "sabled";

const de: Locale = {
  code: "de",
  words: {
    "Next page": "Nächste Seite",
    "Page {1} of {2}": "Seite {1} von {2}",
  },
};

setLocale(de);`}
        />
        <p className="text-ink-muted">
          {tx(
            "In Next.js, call it in a “use client” file that the layout imports. The language belongs to the whole page, so a server that answers in several languages should set it in the browser.",
            "Next.js-д layout импортолдог “use client” файлд дуудна. Хэл бүх хуудсанд үйлчилдэг тул олон хэлээр хариулдаг сервер дээр browser-т тохируулна.",
          )}
        </p>
      </Section>
    </div>
  );
};

export default Theming;
