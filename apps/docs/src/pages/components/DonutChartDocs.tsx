import { DonutChart } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const DonutChartDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        Parts of a whole, at most 8 slices (fold the rest into “Other”). Hover a slice or a legend
        row; screen readers get a table. Colours come from a palette checked for colour blindness in
        light and dark; override <code>--sb-series-1…8</code> for your brand.
      </p>
      <Example
        className="w-full"
        code={`<DonutChart aria-label="Traffic by source" data={[{ name: "Search", value: 4800 }, …]} />`}
      >
        <div className="flex flex-wrap gap-10">
          <DonutChart
            aria-label="Traffic by source"
            data={[
              { name: "Search", value: 4800 },
              { name: "Direct", value: 3100 },
              { name: "Social", value: 1900 },
              { name: "Referral", value: 1200 },
              { name: "Email", value: 600 },
            ]}
          />
          <DonutChart
            aria-label="Budget"
            variant="pie"
            size={120}
            legend="bottom"
            format={(v) => `₮${(v / 1000).toFixed(0)}k`}
            data={[
              { name: "Rent", value: 900000 },
              { name: "Food", value: 450000 },
              { name: "Transport", value: 150000 },
            ]}
          />
        </div>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="DonutChart" />
    </Section>
  </div>
);

export default DonutChartDocs;
