import { Heatmap } from "sabled";
import { ChartPreview } from "../../components/ChartPreview";
import { Playground } from "../../components/Playground";
import { Section, PropTable, Example } from "../../components/DocComponents";
import { useTx } from "../../i18n";
const data = {
  "aria-label": "Orders by hour",
  columns: ["08", "10", "12", "14", "16", "18", "20"],
  rows: [
    { name: "Mon", values: [12, 19, 32, 28, 16, 11, 2] },
    { name: "Tue", values: [8, 15, 28, 21, 18, 15, null] },
    { name: "Wed", values: [12, 20, 25, 33, 22, 18, 6] },
    { name: "Thu", values: [7, 18, 20, 31, 30, 17, 10] },
    { name: "Fri", values: [12, 22, 33, 25, 26, 19, 9] },
  ],
} as const;
export default function HeatmapDocs() {
  const tx = useTx();
  return (
    <>
      <Section title="Playground">
        <p>
          {tx(
            "Compare hourly orders. Missing cells use null. Use arrow keys to move between rows and columns.",
            "Захиалгыг өдөр, цагаар харьцуулна. Дутуу утгыг null гэж тэмдэглэнэ. Сумаар мөр, багана хооронд шилжинэ.",
          )}
        </p>
        <Playground
          component={Heatmap as never}
          of="Heatmap"
          include={["animate", "loading", "interactive"]}
          initial={{ animate: true, loading: false, interactive: true }}
          fixedProps={data}
          fixedCode={[
            'aria-label={"Orders by hour"}',
            'columns={["08","10","12","14","16","18","20"]}',
            'rows={[{"name":"Mon","values":[12,19,32,28,16,11,2]},{"name":"Tue","values":[8,15,28,21,18,15,null]},{"name":"Wed","values":[12,20,25,33,22,18,6]},{"name":"Thu","values":[7,18,20,31,30,17,10]},{"name":"Fri","values":[12,22,33,25,26,19,9]}]}',
          ]}
          frame={(node) => <ChartPreview>{node}</ChartPreview>}
        />
      </Section>
      <Section title="Basic Usage">
        <Example
          code={`import { Heatmap } from "sabled";

export default function Report() {
  return <Heatmap aria-label={"Orders by hour"} columns={["08","10","12","14","16","18","20"]} rows={[{"name":"Mon","values":[12,19,32,28,16,11,2]},{"name":"Tue","values":[8,15,28,21,18,15,null]},{"name":"Wed","values":[12,20,25,33,22,18,6]},{"name":"Thu","values":[7,18,20,31,30,17,10]},{"name":"Fri","values":[12,22,33,25,26,19,9]}]} />;
}`}
        >
          <Heatmap {...data} />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Heatmap" />
      </Section>
    </>
  );
}
