import { useState } from "react";
import * as S from "sabled";
import { Example, Section, PropTable } from "../../components/DocComponents";
export default function FilterBarDocs() {
  const [filters, setFilters] = useState<S.DataFilters>({ status: "paid" });
  return (
    <>
      <Section title="Basic Usage">
        <Example
          className="w-full"
          playground="FilterBar"
          code={
            'import { useState } from "react";\nimport * as S from "sabled";\nexport default function Demo() {\n  const [filters, setFilters] = useState<S.DataFilters>({\n    status: "paid",\n  });\n  return (\n    <S.FilterBar\n      value={filters}\n      onChange={setFilters}\n      fields={[\n        {\n          key: "status",\n          label: "Status",\n          type: "select",\n          options: [\n            { value: "paid", label: "Paid" },\n            { value: "due", label: "Due" },\n          ],\n        },\n        { key: "start", endKey: "end", label: "Period", type: "dates" },\n        { key: "min", type: "number", label: "Minimum" },\n        { key: "max", type: "number", label: "Maximum" },\n      ]}\n    />\n  );\n}\n'
          }
        >
          {() => (
            <S.FilterBar
              value={filters}
              onChange={setFilters}
              fields={[
                {
                  key: "status",
                  label: "Status",
                  type: "select",
                  options: [
                    { value: "paid", label: "Paid" },
                    { value: "due", label: "Due" },
                  ],
                },
                { key: "start", endKey: "end", label: "Period", type: "dates" },
                { key: "min", type: "number", label: "Minimum" },
                { key: "max", type: "number", label: "Maximum" },
              ]}
            />
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="FilterBar" />
      </Section>
    </>
  );
}
