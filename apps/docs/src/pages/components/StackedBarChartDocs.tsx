import { StackedBarChart } from "sabled";
import { ChartPreview } from "../../components/ChartPreview";
import { Playground } from "../../components/Playground";
import { Section, PropTable, Example } from "../../components/DocComponents";
import { useTx } from "../../i18n";
const data = {
  "aria-label": "Monthly revenue",
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  series: [
    { name: "Online", values: [30, 22, 40, 36, 45, 52] },
    { name: "Store", values: [12, 22, 15, 21, 24, 18], color: 3 },
    { name: "Refunds", values: [-4, -7, -5, -6, -4, -8], color: 8 },
  ],
} as const;
export default function StackedBarChartDocs() {
  const tx = useTx();
  return (
    <>
      <Section title="Playground">
        <p>
          {tx(
            "Separate revenue and refunds around zero. Select a series to hide it.",
            "Сарын орлого болон буцаалтыг тэгийн хоёр талд харуулна. Цувааны нэр дээр дарж нууна.",
          )}
        </p>
        <Playground
          component={StackedBarChart as never}
          of="StackedBarChart"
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
            'aria-label={"Monthly revenue"}',
            'labels={["Jan","Feb","Mar","Apr","May","Jun"]}',
            'series={[{"name":"Online","values":[30,22,40,36,45,52]},{"name":"Store","values":[12,22,15,21,24,18],"color":3},{"name":"Refunds","values":[-4,-7,-5,-6,-4,-8],"color":8}]}',
          ]}
          frame={(node) => <ChartPreview>{node}</ChartPreview>}
        />
      </Section>
      <Section title="Basic Usage">
        <Example
          code={`import { StackedBarChart } from "sabled";

export default function Report() {
  return <StackedBarChart aria-label={"Monthly revenue"} labels={["Jan","Feb","Mar","Apr","May","Jun"]} series={[{"name":"Online","values":[30,22,40,36,45,52]},{"name":"Store","values":[12,22,15,21,24,18],"color":3},{"name":"Refunds","values":[-4,-7,-5,-6,-4,-8],"color":8}]} zoomable />;
}`}
        >
          <StackedBarChart {...data} zoomable />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="StackedBarChart" />
      </Section>
    </>
  );
}
