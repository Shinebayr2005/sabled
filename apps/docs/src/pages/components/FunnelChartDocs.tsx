import { FunnelChart } from "sabled";
import { ChartPreview } from "../../components/ChartPreview";
import { Playground } from "../../components/Playground";
import { Section, PropTable, Example } from "../../components/DocComponents";
import { useTx } from "../../i18n";
const data = {
  "aria-label": "Customer conversion",
  stages: [
    { name: "Signed up", value: 1250 },
    { name: "Verified", value: 920 },
    { name: "Trial", value: 530 },
    { name: "Purchased", value: 275 },
  ],
} as const;
export default function FunnelChartDocs() {
  const tx = useTx();
  return (
    <>
      <Section title="Playground">
        <p>
          {tx(
            "Follow each stage from signup to purchase. Percentages use the first stage as the denominator.",
            "Бүртгэлээс худалдан авалт хүртэлх шат бүрийг харуулна. Хувийг эхний шаттай харьцуулж тооцно.",
          )}
        </p>
        <Playground
          component={FunnelChart as never}
          of="FunnelChart"
          include={["animate", "loading", "interactive"]}
          initial={{ animate: true, loading: false, interactive: true }}
          fixedProps={data}
          fixedCode={[
            'aria-label={"Customer conversion"}',
            'stages={[{"name":"Signed up","value":1250},{"name":"Verified","value":920},{"name":"Trial","value":530},{"name":"Purchased","value":275}]}',
          ]}
          frame={(node) => <ChartPreview>{node}</ChartPreview>}
        />
      </Section>
      <Section title="Basic Usage">
        <Example
          code={`import { FunnelChart } from "sabled";

export default function Report() {
  return <FunnelChart aria-label={"Customer conversion"} stages={[{"name":"Signed up","value":1250},{"name":"Verified","value":920},{"name":"Trial","value":530},{"name":"Purchased","value":275}]} />;
}`}
        >
          <FunnelChart {...data} />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="FunnelChart" />
      </Section>
    </>
  );
}
