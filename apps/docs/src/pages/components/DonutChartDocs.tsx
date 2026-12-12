import { Playground } from "../../components/Playground";
import { ChartPreview } from "../../components/ChartPreview";
import { DonutChart } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const sample = {
  "aria-label": "Traffic by source",
  data: [
    { name: "Search", value: 4800 },
    { name: "Direct", value: 3100 },
    { name: "Social", value: 1900 },
    { name: "Referral", value: 1200 },
    { name: "Email", value: 600 },
  ],
};
const DonutChartDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="DonutChart"
        component={DonutChart as never}
        include={["variant", "legend", "animate"]}
        initial={{ variant: "donut", legend: "right", animate: true }}
        fixedProps={sample}
        fixedCode={['aria-label="Traffic by source"', "data={" + JSON.stringify(sample.data) + "}"]}
        frame={(node) => <ChartPreview>{node}</ChartPreview>}
      />
    </Section>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Бүхэл зүйлийн хэсгүүд, дээд тал нь 8 зүсэм (үлдсэнийг “Other”-д нэгтгэ). Зүсэм эсвэл
              legend мөр дээр hover хийнэ; screen reader хүснэгт авна. Өнгө нь цайвар, бараан горимд
              өнгөний сохролд шалгагдсан palette-аас ирнэ; брэнддээ тааруулж{" "}
              <code>--sb-series-1…8</code>-ийг дарж бичнэ.
            </>
          }
        >
          Parts of a whole, at most 8 slices (fold the rest into “Other”). Hover a slice or a legend
          row; screen readers get a table. Colours come from a palette checked for colour blindness
          in light and dark; override <code>--sb-series-1…8</code> for your brand.
        </Tx>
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
    <Section title="Variants and palettes">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              <code>variant="semi"</code> нь хэмжүүр, төсөвт зориулсан хагас цагираг.{" "}
              <code>palette</code> theme-ийн нэг өнгөний сүүдрүүд эсвэл өөрийн өнгө рүү шилжүүлнэ;
              зүсмийн <code>color</code> давуу эрхтэй хэвээр.
            </>
          }
        >
          <code>variant="semi"</code> is a half ring for gauges and budgets. <code>palette</code>{" "}
          switches to shades of one theme colour or your own colours; a slice's <code>color</code>{" "}
          still wins.
        </Tx>
      </p>
      <Example
        className="w-full"
        code={`<DonutChart variant="semi" palette="success" aria-label="Budget" data={budget} label="72%" sublabel="of budget" />
<DonutChart palette={["#0ea5e9", "#a855f7", "#f43f5e"]} legend="bottom" aria-label="Devices" data={devices} />`}
      >
        <div className="flex w-full flex-wrap items-start justify-around gap-8">
          <DonutChart
            variant="semi"
            palette="success"
            size={200}
            aria-label="Budget"
            label="72%"
            sublabel="of budget used"
            legend="bottom"
            data={[
              { name: "Spent", value: 72 },
              { name: "Left", value: 28, color: "var(--color-default-200)" },
            ]}
          />
          <DonutChart
            palette={["#0ea5e9", "#a855f7", "#f43f5e"]}
            legend="bottom"
            aria-label="Devices"
            data={[
              { name: "Desktop", value: 58 },
              { name: "Mobile", value: 34 },
              { name: "Tablet", value: 8 },
            ]}
          />
          <DonutChart
            palette="primary"
            legend="bottom"
            aria-label="Plans"
            data={[
              { name: "Team", value: 40 },
              { name: "Pro", value: 35 },
              { name: "Free", value: 25 },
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
