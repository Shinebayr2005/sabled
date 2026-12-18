import { useMemo, useState } from "react";
import { SearchInput, SegmentedControl } from "sabled";
import { CodeBlock, Section } from "../components/DocComponents";
import { Link } from "../components/Link";
import { useTx } from "../i18n";
import sizes from "../component-sizes.json";

type Sort = "name" | "total";
const kb = (bytes: number) => (bytes / 1000).toFixed(2);

const BundleSize = () => {
  const tx = useTx();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("total");
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sizes.rows.filter((r) => r.name.toLowerCase().includes(q));
    return sort === "name"
      ? list
      : [...list].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  }, [query, sort]);
  const median = [...sizes.rows].sort((a, b) => a.total - b.total)[sizes.rows.length >> 1];

  return (
    <div>
      <Section title={tx("What you pay for", "Юунд төлбөр төлөх вэ")}>
        <div className="space-y-3">
          <p>
            {tx(
              `Each of the ${sizes.rows.length} exports below was bundled on its own from sabled ${sizes.version}: minified, React left out, JS and CSS each compressed with Brotli as the two files a browser downloads. Half of them come in under ${kb(median.total)} kB with their styles.`,
              `Доорх ${sizes.rows.length} export бүрийг sabled ${sizes.version}-аас дангаар нь багцалсан: minify хийсэн, React-ийг хассан, JS ба CSS-ийг хөтөч татах хоёр файл болгон тус тусад нь Brotli-гаар шахсан. Тэдний тал нь загвараа оруулаад ${kb(median.total)} kB-аас бага.`,
            )}
          </p>
          <CodeBlock
            language="tsx"
            code={["Button", "Select", "DataTable"]
              .map((name) => {
                const r = sizes.rows.find((x) => x.name === name)!;
                return `import { ${name} } from "sabled"; // ${kb(r.total)} kB with its styles`;
              })
              .join("\n")}
          />
          <p>
            {tx(
              "Imports share code. Two components cost less than the sum of their rows, because the theme tokens and common pieces (about 2 kB) load once.",
              "Импортууд кодоо хуваалцдаг. Хоёр компонент мөрүүдийнхээ нийлбэрээс бага жинтэй, учир нь theme-ийн токен болон нийтлэг хэсэг (ойролцоогоор 2 kB) нэг л удаа ачаалагдана.",
            )}
          </p>
          <p>
            {tx(
              "Every commit checks each size against its budget, so none can grow without a deliberate change. To see how the same imports weigh in antd, Mantine, HeroUI and MUI, see the comparison on the ",
              "Commit бүр хэмжээ бүрийг төсөвтэй нь тулгадаг тул санаатай өөрчлөлтгүйгээр аль нь ч томрохгүй. Ижил импорт antd, Mantine, HeroUI, MUI-д хэр жинтэйг ",
            )}
            <Link href="/" className="text-accent underline underline-offset-2">
              {tx("home page", "нүүр хуудасны")}
            </Link>
            {tx(".", " харьцуулалтаас харна уу.")}
          </p>
        </div>
      </Section>

      <Section title={tx("Every export", "Бүх export")}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <SearchInput
            aria-label={tx("Filter exports", "Export шүүх")}
            placeholder={tx("Filter by name", "Нэрээр шүүх")}
            value={query}
            onValueChange={setQuery}
            className="max-w-xs"
          />
          <SegmentedControl
            aria-label={tx("Sort", "Эрэмбэ")}
            value={sort}
            onValueChange={(v) => setSort(v as Sort)}
            options={[
              { value: "total", label: tx("Largest first", "Томоос нь") },
              { value: "name", label: tx("A–Z", "А–Я") },
            ]}
          />
          <span className="text-sm text-ink-muted" aria-live="polite">
            {tx(`${rows.length} shown`, `${rows.length} харагдаж байна`)}
          </span>
        </div>
        <div className="overflow-x-auto rounded-xl border border-line bg-panel">
          <table className="w-full min-w-[32rem] border-collapse text-sm">
            <caption className="sr-only">
              {tx(
                "Size of each export, kB after Brotli",
                "Export бүрийн хэмжээ, Brotli-гийн дараах kB",
              )}
            </caption>
            <thead>
              <tr className="border-b border-line text-left text-ink-muted">
                <th scope="col" className="px-4 py-2.5 font-medium">
                  {tx("Export", "Export")}
                </th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">
                  JS
                </th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">
                  CSS
                </th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium text-ink">
                  {tx("Total", "Нийт")}
                </th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">
                  {tx("Budget", "Төсөв")}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name} className="border-b border-line last:border-0">
                  <th
                    scope="row"
                    className="px-4 py-2 text-left font-mono text-xs font-medium text-ink"
                  >
                    {r.name}
                  </th>
                  <td className="px-4 py-2 text-right font-mono text-xs tabular-nums text-ink-muted">
                    {kb(r.js)}
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-xs tabular-nums text-ink-muted">
                    {kb(r.css)}
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-xs font-semibold tabular-nums text-ink">
                    {kb(r.total)}
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-xs tabular-nums text-ink-muted">
                    {kb(r.budget)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink-muted">
          {tx(
            "Regenerate with npm run build, then npm run size:update.",
            "npm run build, дараа нь npm run size:update-ээр шинэчилнэ.",
          )}
        </p>
      </Section>
    </div>
  );
};

export default BundleSize;
