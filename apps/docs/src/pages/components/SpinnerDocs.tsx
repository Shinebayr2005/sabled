import { useState } from "react";
import { Button, Spinner } from "sabled";
import { Playground } from "../../components/Playground";

const WrapDemo = () => {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex flex-col gap-4 max-w-md">
      <Spinner spinning={loading} delay={200}>
        <div className="rounded-xl border border-line p-5">
          <h4 className="font-semibold text-ink mb-1">Monthly report</h4>
          <p className="text-sm text-ink-muted mb-3">
            <Tx mn={<>Агуулга байрандаа бүдгэрч, идэвхгүй болно.</>}>
              Content stays in place, dimmed and inert.
            </Tx>
          </p>
          <Button size="sm" variant="flat">
            Download
          </Button>
        </div>
      </Spinner>
      <div>
        <Button size="sm" onClick={() => setLoading(!loading)}>
          {loading ? "Stop loading" : "Start loading"}
        </Button>
      </div>
    </div>
  );
};
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const SpinnerDocs = () => {
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Spinner"
          component={Spinner as never}
          include={["variant", "color", "size", "label"]}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          className="flex flex-wrap items-center gap-8"
          code={`<Spinner />
<Spinner label="Loading..." />`}
        >
          <Spinner />
          <Spinner label="Loading..." />
        </Example>
      </Section>

      <Section title="Variants, colors and sizes">
        <Example
          className="flex flex-col gap-6"
          code={`<Spinner variant="dots" />
<Spinner color="success" />
<Spinner size="xl" />`}
        >
          <div className="flex flex-wrap items-center gap-8">
            {(["spinner", "dots", "pulse", "bars"] as const).map((v) => (
              <Spinner key={v} variant={v} />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-8">
            {(["default", "primary", "success", "warning", "danger"] as const).map((c) => (
              <Spinner key={c} color={c} />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-8">
            {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => (
              <Spinner key={s} size={s} />
            ))}
          </div>
        </Example>
      </Section>

      <Section title="Usage with Button">
        <Example
          code={`<Button color="primary" disabled startContent={<Spinner size="sm" className="text-white" />}>
  Loading...
</Button>`}
        >
          <div className="flex flex-wrap items-center gap-4">
            <Button
              color="primary"
              disabled
              startContent={<Spinner size="sm" className="text-white" />}
            >
              Loading...
            </Button>
            <Button variant="flat" disabled startContent={<Spinner size="sm" />}>
              Processing
            </Button>
          </div>
        </Example>
      </Section>

      <Section title="Full Page Loading">
        <Example
          code={`// Full page loading overlay
<div className="fixed inset-0 bg-white/80 flex items-center justify-center z-50">
  <Spinner size="lg" label="Loading..." color="primary" />
</div>`}
        >
          <div className="relative bg-sunken rounded-lg h-48 flex items-center justify-center">
            <Spinner size="lg" label="Loading content..." color="primary" />
          </div>
        </Example>
      </Section>

      <Section title="Wrapping Content">
        <Example
          code={`<Spinner spinning={loading} delay={200}>
  <Card>...</Card>
</Spinner>`}
        >
          <WrapDemo />
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable of="Spinner" />
      </Section>
    </div>
  );
};

export default SpinnerDocs;
