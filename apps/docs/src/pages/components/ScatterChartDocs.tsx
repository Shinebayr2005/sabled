import { ScatterChart } from "sabled";
import { ChartPreview } from "../../components/ChartPreview";
import { Playground } from "../../components/Playground";
import { Section, PropTable, Example } from "../../components/DocComponents";
import { useTx } from "../../i18n";
const data = {
  "aria-label": "Price and sales",
  series: [
    {
      name: "Retail",
      points: [
        { x: 12, y: 42 },
        { x: 18, y: 26 },
        { x: 14, y: 31 },
        { x: 11, y: 39 },
        { x: 15, y: 35 },
        { x: 20, y: 30 },
        { x: 22, y: 22 },
        { x: 25, y: 16 },
        { x: 24, y: 21 },
        { x: 21, y: 18 },
      ],
    },
    {
      name: "Online",
      points: [
        { x: 11, y: 26 },
        { x: 13, y: 32 },
        { x: 16, y: 20 },
        { x: 18, y: 28 },
        { x: 19, y: 16 },
        { x: 23, y: 13 },
        { x: 25, y: 11 },
      ],
    },
  ],
} as const;
export default function ScatterChartDocs() {
  const tx = useTx();
  return (
    <>
      <Section title="Playground">
        <p>
          {tx(
            "Compare unit price (X) and units sold (Y). Range indices follow ascending X order.",
            "Нэгж үнэ (X), борлуулсан тоог (Y) харьцуулна. Мужийн индексийг X-ийн өсөх дарааллаар авна.",
          )}
        </p>
        <Playground
          component={ScatterChart as never}
          of="ScatterChart"
          include={["animate", "loading", "interactive", "legend", "zoomable"]}
          initial={{
            animate: true,
            loading: false,
            interactive: true,
            legend: true,
            zoomable: true,
          }}
          fixedProps={data}
          fixedCode={[
            'aria-label={"Price and sales"}',
            'series={[{"name":"Retail","points":[{"x":12,"y":42},{"x":18,"y":26},{"x":14,"y":31},{"x":11,"y":39},{"x":15,"y":35},{"x":20,"y":30},{"x":22,"y":22},{"x":25,"y":16},{"x":24,"y":21},{"x":21,"y":18}]},{"name":"Online","points":[{"x":11,"y":26},{"x":13,"y":32},{"x":16,"y":20},{"x":18,"y":28},{"x":19,"y":16},{"x":23,"y":13},{"x":25,"y":11}]}]}',
          ]}
          frame={(node) => <ChartPreview>{node}</ChartPreview>}
        />
      </Section>
      <Section title="Basic Usage">
        <Example
          code={`import { ScatterChart } from "sabled";

export default function Report() {
  return <ScatterChart aria-label={"Price and sales"} series={[{"name":"Retail","points":[{"x":12,"y":42},{"x":18,"y":26},{"x":14,"y":31},{"x":11,"y":39},{"x":15,"y":35},{"x":20,"y":30},{"x":22,"y":22},{"x":25,"y":16},{"x":24,"y":21},{"x":21,"y":18}]},{"name":"Online","points":[{"x":11,"y":26},{"x":13,"y":32},{"x":16,"y":20},{"x":18,"y":28},{"x":19,"y":16},{"x":23,"y":13},{"x":25,"y":11}]}]} zoomable />;
}`}
        >
          <ScatterChart {...data} zoomable />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="ScatterChart" />
      </Section>
    </>
  );
}
