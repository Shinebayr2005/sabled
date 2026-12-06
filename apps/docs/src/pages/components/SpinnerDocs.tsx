import { useState } from "react";
import { Button, Spinner } from "sabled";

const WrapDemo = () => {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex flex-col gap-4 max-w-md">
      <Spinner spinning={loading} delay={200}>
        <div className="rounded-xl border border-gray-200 p-5">
          <h4 className="font-semibold text-gray-900 mb-1">Monthly report</h4>
          <p className="text-sm text-gray-600 mb-3">Content stays in place, dimmed and inert.</p>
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
import { CodeBlock, DemoBox, PropTable, Section } from "../../components/DocComponents";

const SpinnerDocs = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Spinner</h1>
        <p className="text-xl text-gray-600">Spinners indicate loading or processing states.</p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { Spinner } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox className="flex items-center gap-8">
          <Spinner />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock code={`<Spinner />`} />
        </div>
      </Section>

      <Section title="Sizes">
        <DemoBox className="flex items-center gap-8">
          <Spinner size="xs" />
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
          <Spinner size="xl" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Spinner size="xs" />
<Spinner size="sm" />
<Spinner size="md" />
<Spinner size="lg" />
<Spinner size="xl" />`}
          />
        </div>
      </Section>

      <Section title="Variants">
        <DemoBox className="flex items-center gap-8">
          <Spinner variant="spinner" />
          <Spinner variant="dots" />
          <Spinner variant="pulse" />
          <Spinner variant="bars" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Spinner variant="spinner" />
<Spinner variant="dots" />
<Spinner variant="pulse" />
<Spinner variant="bars" />`}
          />
        </div>
      </Section>

      <Section title="Colors">
        <DemoBox className="flex items-center gap-8">
          <Spinner color="default" />
          <Spinner color="primary" />
          <Spinner color="success" />
          <Spinner color="warning" />
          <Spinner color="danger" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Spinner color="default" />
<Spinner color="primary" />
<Spinner color="success" />
<Spinner color="warning" />
<Spinner color="danger" />`}
          />
        </div>
      </Section>

      <Section title="With Label">
        <DemoBox className="flex items-center gap-8">
          <Spinner label="Loading..." />
          <Spinner label="Processing" color="primary" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Spinner label="Loading..." />
<Spinner label="Processing" color="primary" />`}
          />
        </div>
      </Section>

      <Section title="Usage with Button">
        <DemoBox>
          <div className="flex items-center gap-4">
            <button
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:opacity-70"
              disabled
            >
              <Spinner size="sm" color="default" className="text-white" />
              <span>Loading...</span>
            </button>
            <button
              className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg disabled:opacity-70"
              disabled
            >
              <Spinner size="sm" />
              <span>Processing</span>
            </button>
          </div>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<button disabled className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg">
  <Spinner size="sm" color="default" className="text-white" />
  <span>Loading...</span>
</button>`}
          />
        </div>
      </Section>

      <Section title="Full Page Loading">
        <DemoBox>
          <div className="relative bg-gray-100 rounded-lg h-48 flex items-center justify-center">
            <Spinner size="lg" label="Loading content..." color="primary" />
          </div>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`// Full page loading overlay
<div className="fixed inset-0 bg-white/80 flex items-center justify-center z-50">
  <Spinner size="lg" label="Loading..." color="primary" />
</div>`}
          />
        </div>
      </Section>

      <Section title="Wrapping Content">
        <DemoBox>
          <WrapDemo />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Spinner spinning={loading} delay={200}>
  <Card>...</Card>
</Spinner>`}
          />
        </div>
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
