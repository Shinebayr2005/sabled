import { TreeSelect } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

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
        playground="TreeSelect"
        className="w-full max-w-xs"
        code={`<TreeSelect label="Team" data={data} placeholder="Choose a team" />`}
      >
        {(previewProps) => (
          <>
            <TreeSelect label="Team" data={data} placeholder="Choose a team" {...previewProps} />
          </>
        )}
      </Example>
    </Section>
    <Section title="Multiple with search">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx mn={<>Салааг чагтлахад доорх бүгд чагтлагдана; утга навчнуудыг хадгална.</>}>
          Checking a branch checks everything under it; the value keeps the leaves.
        </Tx>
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
