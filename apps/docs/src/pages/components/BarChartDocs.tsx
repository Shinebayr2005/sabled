import { ChartPreview } from "../../components/ChartPreview";
import { BarChart } from "sabled";
import { Playground } from "../../components/Playground";
import { Section, PropTable, Example } from "../../components/DocComponents";
import { useTx } from "../../i18n";
const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const series = [
  { name: "New", values: [24, 38, 26, 44, 36, 52] },
  { name: "Lost", values: [-4, -8, -5, -10, -7, -6] },
] as const;
export default function BarChartDocs() {
  const tx = useTx();
  return (
    <>
      <Section title="Playground">
        <Playground
          component={BarChart as never}
          of="BarChart"
          include={["zoomable", "loading", "grid", "legend", "interactive", "animate"]}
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
          code={`import { BarChart } from "sabled";

export default function Report() {
return <BarChart aria-label="Monthly totals" labels={["Jan","Feb","Mar","Apr","May","Jun"]} series={[{name:"New",values:[24,38,26,44,36,52]}, {name:"Lost",values:[-4,-8,-5,-10,-7,-6]}]} />;
}`}
        >
          <BarChart aria-label="Monthly totals" labels={labels} series={series} />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="BarChart" />
      </Section>
    </>
  );
}
