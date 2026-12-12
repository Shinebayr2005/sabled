import { useState } from "react";
import * as S from "sabled";
import { Example, Section, PropTable } from "../../components/DocComponents";
export default function SavedViewsDocs() {
  const [views, setViews] = useState<Record<string, S.TableView>>({
    Pending: { filters: { status: "pending" } },
  });
  const [view, setView] = useState<S.TableView>({ filters: { status: "paid" } });
  return (
    <>
      <Section title="Basic Usage">
        <Example
          className="w-full"
          playground="SavedViews"
          code={
            'import { useState } from "react";\nimport * as S from "sabled";\nexport default function Demo() {\n  const [views, setViews] = useState<Record<string, S.TableView>>({\n    Pending: { filters: { status: "pending" } },\n  });\n  const [view, setView] = useState<S.TableView>({\n    filters: { status: "paid" },\n  });\n  return (\n    <>\n      <S.SavedViews\n        views={views}\n        current={view}\n        onChange={setViews}\n        onApply={setView}\n      />\n      <p>Showing {view.filters.status}</p>\n    </>\n  );\n}\n'
          }
        >
          {() => (
            <>
              <S.SavedViews views={views} current={view} onChange={setViews} onApply={setView} />
              <p className="mt-3 text-sm text-ink-muted">Showing {view.filters.status}</p>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="SavedViews" />
      </Section>
    </>
  );
}
