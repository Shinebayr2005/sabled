import { ChartPreview } from "../../components/ChartPreview";
import { LineChart } from "sabled";
import { Playground } from "../../components/Playground";
import { Section, PropTable, Example } from "../../components/DocComponents";
import { useTx } from "../../i18n";
const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const series = [
  { name: "Online", values: [22, 38, 29, 48, 42, 62] },
  { name: "Retail", values: [10, 16, 13, 25, 23, 34] },
] as const;
export default function LineChartDocs() {
  const tx = useTx();
  return (
    <>
      <Section title="Playground">
        <Playground
          component={LineChart as never}
          of="LineChart"
          include={[
            "zoomable",
            "loading",
            "curve",
            "dots",
            "grid",
            "legend",
            "interactive",
            "animate",
          ]}
          initial={{
            zoomable: false,
            loading: false,
            grid: true,
            legend: true,
            interactive: true,
            animate: true,
          }}
          fixedProps={{ labels, series, "aria-label": "Monthly totals" }}
          fixedCode={[
            'aria-label="Monthly totals"',
            "labels={" + JSON.stringify(labels) + "}",
            "series={" + JSON.stringify(series) + "}",
          ]}
          frame={(node) => <ChartPreview>{node}</ChartPreview>}
        />
      </Section>
      <Section title="Basic Usage">
        <p>
          {tx(
            "Focus the plot and use the arrow keys, Home or End to inspect values. Use null for missing observations.",
            "График дээр фокус аваад сум, Home, End товчоор утгыг шалгана. Дутуу утгыг null гэж өгнө.",
          )}
        </p>
        <Example
          code={`import { LineChart } from "sabled";

export default function Report() {
return <LineChart aria-label="Monthly totals" labels={["Jan","Feb","Mar","Apr","May","Jun"]} series={[{name:"Online",values:[22,38,29,48,42,62]}, {name:"Retail",values:[10,16,13,25,23,34]}]} />;
}`}
        >
          <LineChart aria-label="Monthly totals" labels={labels} series={series} />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="LineChart" />
      </Section>
    </>
  );
}
