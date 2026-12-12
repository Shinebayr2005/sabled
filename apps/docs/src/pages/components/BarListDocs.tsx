import { Playground } from "../../components/Playground";
import { BarList } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const sample = {
  "aria-label": "Page visitors",
  data: [
    { name: "/", value: 4210 },
    { name: "/docs/installation", value: 2890 },
    { name: "/components/button", value: 1830 },
    { name: "/blog/v1", value: 1204 },
    { name: "/pricing", value: 612 },
  ],
};
const BarListDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="BarList"
        component={BarList as never}
        include={["variant", "sort", "showPercent", "animate"]}
        initial={{ variant: "tinted", sort: "desc", showPercent: false, animate: true }}
        fixedProps={sample}
        fixedCode={['aria-label="Page visitors"', "data={" + JSON.stringify(sample.data) + "}"]}
        frame={(node) => <div className="w-full min-w-0">{node}</div>}
      />
    </Section>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx mn={<>Эрэмбэлсэн утгууд шошготойгоо хамт: хайх тайлбар (legend) хэрэггүй.</>}>
          Ranked values with their labels in place: no legend to look up.
        </Tx>
      </p>
      <Example
        className="w-full"
        code={`<BarList data={[{ name: "/", value: 4210, href: "/" }, …]} />`}
      >
        <div className="w-full max-w-md">
          <div className="mb-2 flex justify-between text-xs font-medium text-ink-muted">
            <span>Page</span>
            <span>Visitors</span>
          </div>
          <BarList
            data={[
              { name: "/", value: 4210, href: "#bar-list" },
              { name: "/docs/installation", value: 2890, href: "#bar-list" },
              { name: "/components/button", value: 1830, href: "#bar-list" },
              { name: "/blog/v1", value: 1204, href: "#bar-list" },
              { name: "/pricing", value: 612, href: "#bar-list" },
            ]}
          />
        </div>
      </Example>
    </Section>
    <Section title="Variants and colours">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              <code>variant="line"</code> шошгыг нимгэн мөрний дээр гаргана. Нэг <code>color</code>{" "}
              эсвэл <code>palette</code> сонгоно: ангиллын өнгөнүүд, theme-ийн нэг өнгөний сүүдрүүд,
              эсвэл өөрийн массив. <code>showPercent</code> мөр бүрийн эзлэх хувийг нэмнэ.
            </>
          }
        >
          <code>variant="line"</code> puts the label above a thin bar. Pick one <code>color</code>,
          or a <code>palette</code>: the categorical hues, shades of a theme colour, or your own
          array. <code>showPercent</code> adds each row's share.
        </Tx>
      </p>
      <Example
        className="w-full"
        code={`<BarList variant="line" palette="categorical" showPercent data={langs} />
<BarList palette="primary" data={countries} />
<BarList color="#e11d48" data={plans} />`}
      >
        <div className="grid w-full gap-8 md:grid-cols-3">
          <BarList
            variant="line"
            palette="categorical"
            showPercent
            data={[
              { name: "TypeScript", value: 62 },
              { name: "JavaScript", value: 24 },
              { name: "CSS", value: 10 },
              { name: "Other", value: 4 },
            ]}
          />
          <BarList
            palette="primary"
            data={[
              { name: "Mongolia", value: 3400 },
              { name: "Japan", value: 2100 },
              { name: "Germany", value: 1500 },
              { name: "Brazil", value: 800 },
            ]}
          />
          <BarList
            color="#e11d48"
            data={[
              { name: "Free", value: 920 },
              { name: "Pro", value: 410 },
              { name: "Team", value: 130 },
            ]}
          />
        </div>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="BarList" />
    </Section>
  </div>
);

export default BarListDocs;
