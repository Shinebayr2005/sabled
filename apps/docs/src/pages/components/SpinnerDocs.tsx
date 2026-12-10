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
        <Example className="flex items-center gap-8" code={`<Spinner />`}>
          <Spinner />
        </Example>
      </Section>

      <Section title="Sizes">
        <Example
          className="flex items-center gap-8"
          code={`<Spinner size="xs" />
<Spinner size="sm" />
<Spinner size="md" />
<Spinner size="lg" />
<Spinner size="xl" />`}
        >
          <Spinner size="xs" />
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
          <Spinner size="xl" />
        </Example>
      </Section>

      <Section title="Variants">
        <Example
          className="flex items-center gap-8"
          code={`<Spinner variant="spinner" />
<Spinner variant="dots" />
<Spinner variant="pulse" />
<Spinner variant="bars" />`}
        >
          <Spinner variant="spinner" />
          <Spinner variant="dots" />
          <Spinner variant="pulse" />
          <Spinner variant="bars" />
        </Example>
      </Section>

      <Section title="Colors">
        <Example
          className="flex items-center gap-8"
          code={`<Spinner color="default" />
<Spinner color="primary" />
<Spinner color="success" />
<Spinner color="warning" />
<Spinner color="danger" />`}
        >
          <Spinner color="default" />
          <Spinner color="primary" />
          <Spinner color="success" />
          <Spinner color="warning" />
          <Spinner color="danger" />
        </Example>
      </Section>

      <Section title="With Label">
        <Example
          className="flex items-center gap-8"
          code={`<Spinner label="Loading..." />
<Spinner label="Processing" color="primary" />`}
        >
          <Spinner label="Loading..." />
          <Spinner label="Processing" color="primary" />
        </Example>
      </Section>

      <Section title="Usage with Button">
        <Example
          code={`<button disabled className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg">
  <Spinner size="sm" color="default" className="text-white" />
  <span>Loading...</span>
</button>`}
        >
          <div className="flex items-center gap-4">
            <button
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:opacity-70"
              disabled
            >
              <Spinner size="sm" color="default" className="text-white" />
              <span>Loading...</span>
            </button>
            <button
              className="inline-flex items-center gap-2 px-4 py-2 bg-sunken text-ink rounded-lg disabled:opacity-70"
              disabled
            >
              <Spinner size="sm" />
              <span>Processing</span>
            </button>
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
        <PropTable
          of="Spinner"
          props={[
            {
              name: "size",
              type: '"xs" | "sm" | "md" | "lg" | "xl"',
              default: '"md"',
              description: "Spinner size",
            },
            {
              name: "variant",
              type: '"spinner" | "dots" | "pulse" | "bars"',
              default: '"spinner"',
              description: "Spinner animation variant",
            },
            {
              name: "color",
              type: '"default" | "primary" | "success" | "warning" | "danger"',
              default: '"primary"',
              description: "Spinner color",
            },
            {
              name: "label",
              type: "string",
              default: "-",
              description: "Loading text label",
            },
            {
              name: "className",
              type: "string",
              default: "-",
              description: "Additional CSS classes",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default SpinnerDocs;
