import { ChartPreview } from "../../components/ChartPreview";
import { CompositeChart } from "sabled";
import { Playground } from "../../components/Playground";
import { Section, PropTable, Example } from "../../components/DocComponents";
import { useTx } from "../../i18n";
const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const series = [
  { name: "Orders", type: "bar", values: [16, 28, 24, 37, 32, 48] },
  { name: "Target", type: "line", color: 2, values: [22, 24, 27, 32, 38, 44] },
] as const;
export default function CompositeChartDocs() {
  const tx = useTx();
  return (
    <>
      <Section title="Playground">
        <Playground
          component={CompositeChart as never}
          of="CompositeChart"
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
          code={`import { CompositeChart } from "sabled";

export default function Report() {
return <CompositeChart aria-label="Monthly totals" labels={["Jan","Feb","Mar","Apr","May","Jun"]} series={[{name:"Orders",type:"bar",values:[16,28,24,37,32,48]}, {name:"Target",type:"line",color:2,values:[22,24,27,32,38,44]}]} />;
}`}
        >
          <CompositeChart aria-label="Monthly totals" labels={labels} series={series} />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="CompositeChart" />
      </Section>
    </>
  );
}
