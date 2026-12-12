import { RadarChart } from "sabled";
import { ChartPreview } from "../../components/ChartPreview";
import { Playground } from "../../components/Playground";
import { Section, PropTable, Example } from "../../components/DocComponents";
import { useTx } from "../../i18n";
const data = {
  "aria-label": "Team metrics",
  labels: ["Speed", "Quality", "Support", "Delivery", "Stability"],
  series: [
    { name: "Team A", values: [92, 82, 60, 90, 78] },
    { name: "Team B", values: [64, 94, 91, 69, 86] },
  ],
  max: 100,
} as const;
export default function RadarChartDocs() {
  const tx = useTx();
  return (
    <>
      <Section title="Playground">
        <p>
          {tx(
            "Compare teams on a shared scale. Use three or more axes and non-negative values.",
            "Багуудыг ижил хуваариар харьцуулна. Гурваас олон эсвэл гурван тэнхлэгт сөрөг бус утга өгнө.",
          )}
        </p>
        <Playground
          component={RadarChart as never}
          of="RadarChart"
          include={["animate", "loading", "interactive", "legend"]}
          initial={{ animate: true, loading: false, interactive: true, legend: true }}
          fixedProps={data}
          fixedCode={[
            'aria-label={"Team metrics"}',
            'labels={["Speed","Quality","Support","Delivery","Stability"]}',
            'series={[{"name":"Team A","values":[92,82,60,90,78]},{"name":"Team B","values":[64,94,91,69,86]}]}',
            "max={100}",
          ]}
          frame={(node) => <ChartPreview>{node}</ChartPreview>}
        />
      </Section>
      <Section title="Basic Usage">
        <Example
          code={`import { RadarChart } from "sabled";

export default function Report() {
  return <RadarChart aria-label={"Team metrics"} labels={["Speed","Quality","Support","Delivery","Stability"]} series={[{"name":"Team A","values":[92,82,60,90,78]},{"name":"Team B","values":[64,94,91,69,86]}]} max={100} />;
}`}
        >
          <RadarChart {...data} />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="RadarChart" />
      </Section>
    </>
  );
}
