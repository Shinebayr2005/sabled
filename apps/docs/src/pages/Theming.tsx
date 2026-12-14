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
  setTheme,
  themeVariables,
  type ThemeOptions,
  type ThemeMode,
  type ThemeRadius,
} from "sabled";
import { CodeBlock, DemoBox, Section } from "../components/DocComponents";
import { useTx } from "../i18n";

const DEFAULTS = {
  primary: "#006fee",
  secondary: "#9353d3",
  success: "#17c964",
  warning: "#f5a524",
  danger: "#e11d48",
  info: "#06b7db",
};
type Colors = typeof DEFAULTS;

const PRESETS: { name: string; colors: Colors }[] = [
  { name: "Default", colors: DEFAULTS },
  {
    name: "Forest",
    colors: {
      primary: "#15803d",
      secondary: "#0e7490",
      success: "#65a30d",
      warning: "#ca8a04",
      danger: "#b91c1c",
      info: "#0369a1",
    },
  },
  {
    name: "Sunset",
    colors: {
      primary: "#ea580c",
      secondary: "#db2777",
      success: "#16a34a",
      warning: "#eab308",
      danger: "#dc2626",
      info: "#2563eb",
    },
  },
  {
    name: "Mono",
    colors: {
      primary: "#3f3f46",
      secondary: "#71717a",
      success: "#22c55e",
      warning: "#f59e0b",
      danger: "#ef4444",
      info: "#52525b",
    },
  },
];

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
  const css = `/* Load after sabled/styles.css. Set <html data-theme="${mode}">. */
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
      <Section title="Theme builder">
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

      <Section title="Theme scales and CSS export">
        <p className="text-ink-muted mb-4">
          {tx(
            "Spacing sets the base unit. Density multiplies that unit for gaps, padding and control sizes. Type size scales body text independently. Border and shadow apply to standard borders and elevations. Download CSS and apply the indicated data-theme to your root element.",
            "Зай нь үндсэн нэгжийг тогтооно. Нягтрал нь завсар, дотор зай, удирдлагын хэмжээг энэ нэгжээр өсгөж, багасгана. Бичвэрийн хэмжээг тусад нь тохируулна. Хүрээ, сүүдэр нь стандарт загваруудад үйлчилнэ. CSS файлаа татаж, заасан data-theme утгыг үндсэн элементэд тавина.",
          )}
        </p>
        <CodeBlock language="css" code={css} />
      </Section>

      <Section title="Component defaults and custom variants">
        <p className="text-ink-muted mb-4">
          {tx(
            "Define your component once outside render. Instance props override the named variant, which overrides defaults. Classes accumulate and styles merge per slot. The original component stays unchanged.",
            "Компонентоо render функцийн гадна нэг удаа үүсгэнэ. Шууд өгсөн утга нь сонгосон хувилбараас, хувилбар нь үндсэн тохиргооноос давуу. Хэсэг бүрийн класс болон загварыг нэгтгэнэ. Эх компонент өөрчлөгдөхгүй.",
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

      <Section title="Styling inner parts (classNames and styles)">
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
        <DemoBox className="grid gap-4 sm:grid-cols-2">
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
        </DemoBox>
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
    </div>
  );
};

export default Theming;
