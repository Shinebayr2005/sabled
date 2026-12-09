import { TreeSelect } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const data = [
  {
    key: "eng",
    label: "Engineering",
    children: [
      { key: "web", label: "Web" },
      { key: "mobile", label: "Mobile" },
      { key: "infra", label: "Infrastructure", children: [{ key: "sre", label: "SRE" }] },
    ],
  },
  {
    key: "design",
    label: "Design",
    children: [
      { key: "brand", label: "Brand" },
      { key: "product", label: "Product design" },
    ],
  },
  { key: "sales", label: "Sales" },
];

const TreeSelectDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example
        className="w-full max-w-xs"
        code={`<TreeSelect label="Team" data={data} placeholder="Choose a team" />`}
      >
        <TreeSelect label="Team" data={data} placeholder="Choose a team" />
      </Example>
    </Section>
    <Section title="Multiple with search">
      <p className="mb-4 text-sm text-ink-muted">
        Checking a branch checks everything under it; the value keeps the leaves.
      </p>
      <Example
        className="w-full max-w-xs"
        code={`<TreeSelect label="Teams" data={data} multiple searchable expandAll />`}
      >
        <TreeSelect
          label="Teams"
          data={data}
          multiple
          searchable
          expandAll
          defaultValue={["web", "mobile"]}
        />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="TreeSelect" />
    </Section>
  </div>
);

export default TreeSelectDocs;
