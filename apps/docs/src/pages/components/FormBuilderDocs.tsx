import { useState } from "react";
import * as S from "sabled";
import { Example, Section, PropTable } from "../../components/DocComponents";
export default function FormBuilderDocs() {
  const [result, setResult] = useState("");
  return (
    <>
      <Section title="Basic Usage">
        <Example
          className="w-full"
          playground="FormBuilder"
          code={
            'import { useState } from "react";\nimport * as S from "sabled";\nexport default function Demo() {\n  const [result, setResult] = useState("");\n  return (\n    <>\n      <S.FormBuilder\n        steps={[\n          {\n            title: "Account",\n            fields: [\n              { name: "kind", label: "Account type", required: true },\n              {\n                name: "company",\n                label: "Company",\n                required: true,\n                when: { field: "kind", equals: "Business" },\n              },\n            ],\n          },\n          {\n            title: "Contact",\n            fields: [\n              {\n                name: "email",\n                label: "Email",\n                type: "email",\n                required: true,\n              },\n            ],\n          },\n        ]}\n        onSave={(data) => setResult(data.email)}\n      />\n      <span role="status">{result}</span>\n    </>\n  );\n}\n'
          }
        >
          {() => (
            <>
              <S.FormBuilder
                steps={[
                  {
                    title: "Account",
                    fields: [
                      { name: "kind", label: "Account type", required: true },
                      {
                        name: "company",
                        label: "Company",
                        required: true,
                        when: { field: "kind", equals: "Business" },
                      },
                    ],
                  },
                  {
                    title: "Contact",
                    fields: [{ name: "email", label: "Email", type: "email", required: true }],
                  },
                ]}
                onSave={(data) => setResult(data.email)}
              />
              <span role="status">{result}</span>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="FormBuilder" />
      </Section>
    </>
  );
}
