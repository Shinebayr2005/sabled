import { useEffect, useRef, useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Input,
  Progress,
  resetTheme,
  setTheme,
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
    },
  },
];

const RADII: ThemeRadius[] = ["none", "sm", "md", "lg"];

const Theming = () => {
  const previewRef = useRef<HTMLDivElement>(null);
  const [colors, setColors] = useState<Colors>(DEFAULTS);
  const [radius, setRadius] = useState<ThemeRadius>("md");
  const [mode, setMode] = useState<ThemeMode>("light");

  // Theme only the preview box, so the docs themselves stay unchanged.
  useEffect(() => {
    const target = previewRef.current;
    if (!target) return;
    setTheme({ ...colors, radius, mode, target });
    return () => resetTheme(target);
  }, [colors, radius, mode]);

  const changed = (Object.keys(colors) as (keyof Colors)[]).filter(
    (k) => colors[k] !== DEFAULTS[k],
  );
  const code = `import { setTheme } from "sabled";

setTheme({
${[
  ...changed.map((k) => `  ${k}: "${colors[k]}",`),
  ...(radius !== "md" ? [`  radius: "${radius}",`] : []),
  ...(mode !== "light" ? [`  mode: "${mode}",`] : []),
].join("\n")}
});`;

  const tx = useTx();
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
                    variant="bordered"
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
                <label key={key} className="flex items-center gap-3 text-sm text-ink">
                  <input
                    type="color"
                    value={colors[key]}
                    onChange={(e) => setColors((c) => ({ ...c, [key]: e.target.value }))}
                    className="h-8 w-10 cursor-pointer rounded border border-line bg-panel p-0.5"
                  />
                  <span className="w-20 capitalize">{key}</span>
                  <code className="text-xs text-ink-muted">{colors[key]}</code>
                </label>
              ))}
            </div>

            <div>
              <p className="text-sm font-medium text-ink mb-2">{tx("Radius", "Радиус")}</p>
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
          </div>

          <div
            ref={previewRef}
            data-testid="theme-preview"
            className="rounded-xl border border-line p-6 space-y-5"
            style={{ background: "var(--color-background)", color: "var(--color-foreground)" }}
          >
            <div className="flex flex-wrap gap-2">
              <Button color="primary">Primary</Button>
              <Button color="secondary">Secondary</Button>
              <Button color="success" variant="flat">
                Success
              </Button>
              <Button color="warning" variant="bordered">
                Warning
              </Button>
              <Button color="danger" variant="shadow">
                Danger
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Email" placeholder="you@example.com" />
              <Input label="Name" variant="bordered" color="primary" placeholder="Jane" />
            </div>
            <div className="flex items-center gap-5">
              <Checkbox label="Remember me" defaultChecked />
              <Badge content="3" color="danger">
                <Avatar name="Jane Doe" color="primary" />
              </Badge>
              <Avatar name="Bo Li" color="secondary" isBordered />
            </div>
            <Progress value={65} color="primary" label="Progress" showValueLabel />
          </div>
        </div>
        <div className="mt-4">
          <CodeBlock code={code} />
        </div>
      </Section>

      <Section title="With CSS only">
        <p className="text-ink-muted mb-4">
          {tx(
            "Every color is a CSS variable, and its 50–900 shades are derived from it. Override them in your own stylesheet; it wins over sabled's defaults.",
            "Өнгө бүр CSS хувьсагч бөгөөд 50–900 өнгөний түвшин үүнээс гаргагдана. Өөрийн стильд дарж бичихэд sabled-ийн анхдагч утгаас давуу эрхтэй.",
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

      <Section title="Styling inner parts (classNames)">
        <p className="text-ink-muted mb-4">
          {tx(
            <>
              <code>className</code> styles a component&apos;s main element. To style its inner
              parts, pass <code>classNames</code> with one entry per slot. Your Tailwind classes win
              over sabled&apos;s defaults.
            </>,
            <>
              <code>className</code> нь компонентын үндсэн элементийг стильдэнэ. Дотоод хэсгүүдийг
              стильдэхийн тулд slot бүрт нэг утгатай <code>classNames</code> дамжуулна. Таны
              Tailwind класс sabled-ийн анхдагчаас давуу эрхтэй.
            </>,
          )}
        </p>
        <DemoBox className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Username"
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

<Card classNames={{ header: "font-semibold", footer: "text-right" }} />`}
          />
        </div>
        <p className="text-ink-muted mt-4 text-sm">
          {tx(
            "Every component takes classNames; the slots each one has are listed in its API table and show up in your editor's autocomplete.",
            "Бүх компонент classNames авна. Тус бүрийн slot-ууд нь API хүснэгтэд байгаа бөгөөд editor-ийн autocomplete-д харагдана.",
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
              Бараан горимыг өөрөө асаана. <code>&lt;html&gt;</code> эсвэл дурын container-т{" "}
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
