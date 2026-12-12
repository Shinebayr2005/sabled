import { Cascader } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const places = [
  {
    value: "ub",
    label: "Ulaanbaatar",
    children: [
      {
        value: "sbd",
        label: "Sükhbaatar",
        children: [
          { value: "1", label: "1st khoroo" },
          { value: "2", label: "2nd khoroo" },
        ],
      },
      { value: "bzd", label: "Bayanzürkh", children: [{ value: "3", label: "3rd khoroo" }] },
      { value: "khud", label: "Khan-Uul" },
    ],
  },
  {
    value: "orkhon",
    label: "Orkhon",
    children: [{ value: "erdenet", label: "Erdenet" }],
  },
  { value: "gobi", label: "Ömnögovi", disabled: true },
];

const CascaderDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Сум товч багана дотор шилжинэ; Баруун нь дараагийнхыг нээж, Зүүн нь буцаж, Enter
              сонгоно.
            </>
          }
        >
          Arrow keys move inside a column; Right opens the next one, Left goes back, Enter picks.
        </Tx>
      </p>
      <Example
        playground="Cascader"
        className="w-full max-w-xs"
        code={`<Cascader label="Address" options={places} placeholder="City / district / khoroo" />`}
      >
        {(previewProps) => (
          <>
            <Cascader
              label="Address"
              options={places}
              placeholder="City / district / khoroo"
              {...previewProps}
            />
          </>
        )}
      </Example>
    </Section>
    <Section title="Hover and pick any level">
      <Example
        className="w-full max-w-xs"
        code={`<Cascader options={places} expandTrigger="hover" changeOnSelect />`}
      >
        <Cascader
          label="Region"
          options={places}
          expandTrigger="hover"
          changeOnSelect
          variant="outlined"
          defaultValue={["ub", "sbd"]}
        />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Cascader" />
    </Section>
  </div>
);

export default CascaderDocs;
