import { GaugeChart } from "sabled";
import { ChartPreview } from "../../components/ChartPreview";
import { Playground } from "../../components/Playground";
import { Section, PropTable, Example } from "../../components/DocComponents";
import { useTx } from "../../i18n";
const data = {
  "aria-label": "Service uptime",
  value: 84,
  target: 90,
  min: 0,
  max: 100,
  color: 3,
} as const;
export default function GaugeChartDocs() {
  const tx = useTx();
  return (
    <>
      <Section title="Playground">
        <p>
          {tx(
            "Track a KPI against a target. The marker shows the target. The upper bound must exceed the lower bound.",
            "KPI-ийн утгыг зорилттой харьцуулна. Зураас нь зорилтыг заана. Дээд хязгаар доод хязгаараас их байна.",
          )}
        </p>
        <Playground
          component={GaugeChart as never}
          of="GaugeChart"
          include={["animate", "loading"]}
          initial={{ animate: true, loading: false }}
          fixedProps={data}
          fixedCode={[
            'aria-label={"Service uptime"}',
            "value={84}",
            "target={90}",
            "min={0}",
            "max={100}",
            "color={3}",
          ]}
          frame={(node) => <ChartPreview>{node}</ChartPreview>}
        />
      </Section>
      <Section title="Basic Usage">
        <Example
          code={`import { GaugeChart } from "sabled";

export default function Report() {
  return <GaugeChart aria-label={"Service uptime"} value={84} target={90} min={0} max={100} color={3} />;
}`}
        >
          <GaugeChart {...data} />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="GaugeChart" />
      </Section>
    </>
  );
}
