import { useState } from "react";
import { Button, ErrorBoundary } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

function Chart({ broken }: { broken: boolean }) {
  if (broken) throw new Error("Cannot read properties of undefined (reading 'points')");
  return (
    <div className="flex h-24 items-end gap-1">
      {[4, 7, 5, 9, 6, 8].map((h, i) => (
        <span key={i} className="w-6 rounded-t bg-primary" style={{ height: h * 10 }} />
      ))}
    </div>
  );
}

const ErrorBoundaryDocs = () => {
  const [broken, setBroken] = useState(false);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          One broken widget shouldn't blank the page. Wrap it; the fallback gets the error and a
          <code> reset</code>. Report with onError; reset on route change with resetKeys.
        </p>
        <Example
          code={`<ErrorBoundary onError={report} resetKeys={[pathname]}>\n  <Chart />\n</ErrorBoundary>`}
        >
          <div className="flex w-full max-w-sm flex-col gap-3">
            <Button
              size="sm"
              variant="flat"
              color="danger"
              onClick={() => setBroken(true)}
              className="self-start"
            >
              Break the chart
            </Button>
            <ErrorBoundary onReset={() => setBroken(false)}>
              <Chart broken={broken} />
            </ErrorBoundary>
          </div>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="ErrorBoundary" />
      </Section>
    </div>
  );
};

export default ErrorBoundaryDocs;
