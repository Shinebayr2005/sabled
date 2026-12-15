import { Example, Section, PropTable, CodeBlock } from "../../components/DocComponents";
import Dashboard from "../../blocks/Dashboard";
import source from "../../blocks/Dashboard.tsx?raw";
import { useLang, useTx } from "../../i18n";
export default function DataTableDocs() {
  const tx = useTx();
  const mn = useLang() === "mn";
  return (
    <>
      <Section title="Playground">
        <Example playground="DataTable" code={source}>
          <Dashboard mn={mn} />
        </Example>
      </Section>
      <Section title="Column layout & bulk actions">
        <p>
          {tx(
            "Use defaultColumnLayout for local state or pair columnLayout with onColumnLayoutChange. Set hidden to column keys, widths to pixel values and pinned to one key. Keep a visible column. renderBulkActions receives selected keys across pages and a clear function.",
            "Дотоод төлөвт defaultColumnLayout, гаднаас удирдахдаа columnLayout ба onColumnLayoutChange ашиглана. hidden-д нуух баганын түлхүүрүүд, widths-д өргөнийг пикселээр, pinned-д нэг түлхүүр өгнө. Нэгээс доошгүй багана харагдана. renderBulkActions нь бүх хуудасны сонгосон түлхүүрүүд болон сонголт арилгах функц авна.",
          )}
        </p>
      </Section>
      <Section title="Server requests">
        <p>
          {tx(
            "Search waits 250 ms after the last edit by default. Typing keeps the current cells in place. When the delay expires, DataTable requests page 1 and cancels the previous request. Forward the AbortSignal to fetch.",
            "Хайлт анхдагч тохиргоогоор сүүлийн өөрчлөлтөөс хойш 250 мс хүлээнэ. Бичих үед харагдаж буй нүднүүдийг дахин зурахгүй. Хугацаа дуусахад DataTable өмнөх хүсэлтийг цуцалж, эхний хуудсыг хүснэ. AbortSignal-ийг fetch рүү дамжуулаарай.",
          )}
        </p>
        <p>
          {tx(
            "Pass a stable loadPage function. Filter and sort before slicing pages. Return rows with stable IDs and the total matching count. A rejected request shows Retry.",
            "Тогтвортой loadPage функц дамжуулна. Шүүж, эрэмбэлсний дараа хуудаслаарай. Мөр бүр тогтмол ID-тай байна. Нийт илэрцийн тоог буцаана. Алдаа гарвал дахин оролдох товч гарна.",
          )}
        </p>
        <CodeBlock
          code={`import type { DataPage, DataQuery } from "sabled";
type Invoice = {id: string; customer: string; amount: number};

async function loadPage(query: DataQuery, signal: AbortSignal): Promise<DataPage<Invoice>> {
  const response = await fetch("/api/invoices/search", {
    method: "POST", signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(query),
  });
  if (!response.ok) throw new Error("Could not load invoices");
  return response.json();
}`}
        />
      </Section>
      <Section title="CSV">
        <p>
          {tx(
            "Use renderPageActions to export visible columns from the loaded page. For all matching records, send the same filters and sort to your server.",
            "renderPageActions ашиглаж тухайн хуудасны харагдах баганыг татна. Бүх мөрийг татах бол серверт ижил шүүлтүүр, эрэмбэ дамжуулна.",
          )}
        </p>
        <CodeBlock
          code={`import { exportCSV, type DataQuery } from "sabled";
const csv = exportCSV([{ customer: "Ану" }], [
  { title: "Customer", value: row => row.customer }
]);

async function exportAll(query: DataQuery, signal: AbortSignal) {
  const { filters, search, sort } = query;
  const result = await fetch("/api/invoices/export", {
    method: "POST", signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filters, search, sort })
  });
  if (!result.ok) throw new Error("Export failed");
  return result.blob();
}`}
        />
      </Section>
      <Section title="API Reference">
        <PropTable of="DataTable" />
      </Section>
    </>
  );
}
