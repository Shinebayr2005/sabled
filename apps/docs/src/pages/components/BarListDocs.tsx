import { BarList } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const BarListDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        Ranked values with their labels in place: no legend to look up.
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
    <Section title="API Reference">
      <PropTable of="BarList" />
    </Section>
  </div>
);

export default BarListDocs;
