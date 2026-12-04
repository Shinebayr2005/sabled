import { Progress } from "sabled";
import { CodeBlock, DemoBox, PropTable, Section } from "../../components/DocComponents";

const ProgressDocs = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Progress</h1>
        <p className="text-xl text-gray-600">
          Progress bars indicate the completion status of an operation or process.
        </p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { Progress } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox className="space-y-4">
          <Progress value={30} />
          <Progress value={50} />
          <Progress value={80} />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Progress value={30} />
<Progress value={50} />
<Progress value={80} />`}
          />
        </div>
      </Section>

      <Section title="Colors">
        <DemoBox className="space-y-4">
          <Progress value={60} color="default" />
          <Progress value={60} color="primary" />
          <Progress value={60} color="secondary" />
          <Progress value={60} color="success" />
          <Progress value={60} color="warning" />
          <Progress value={60} color="danger" />
        </DemoBox>
      </Section>

      <Section title="Sizes">
        <DemoBox className="space-y-6">
          <Progress value={60} size="sm" label="Small" />
          <Progress value={60} size="md" label="Medium" />
          <Progress value={60} size="lg" label="Large" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Progress value={60} size="sm" />
<Progress value={60} size="md" />
<Progress value={60} size="lg" />`}
          />
        </div>
      </Section>

      <Section title="With Label">
        <DemoBox className="space-y-4">
          <Progress value={45} label="Loading..." />
          <Progress value={75} label="Uploading files" showValueLabel />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Progress value={45} label="Loading..." />
<Progress value={75} label="Uploading files" showValueLabel />`}
          />
        </div>
      </Section>

      <Section title="Show Value">
        <DemoBox className="space-y-4">
          <Progress value={65} showValueLabel />
          <Progress value={100} showValueLabel color="success" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock code={`<Progress value={65} showValueLabel />`} />
        </div>
      </Section>

      <Section title="Striped">
        <DemoBox className="space-y-4">
          <Progress value={60} isStriped />
          <Progress value={60} isStriped color="primary" />
          <Progress value={60} isStriped color="success" />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock code={`<Progress value={60} isStriped />`} />
        </div>
      </Section>

      <Section title="Indeterminate">
        <DemoBox className="space-y-4">
          <Progress isIndeterminate color="primary" />
          <Progress isIndeterminate color="secondary" />
        </DemoBox>
        <div className="mt-4">
          <p className="text-gray-600 mb-2">
            Use indeterminate progress when the completion percentage is unknown.
          </p>
          <CodeBlock code={`<Progress isIndeterminate color="primary" />`} />
        </div>
      </Section>

      <Section title="Custom Value Format">
        <DemoBox className="space-y-4">
          <Progress
            value={750}
            maxValue={1000}
            showValueLabel
            formatOptions={{ style: "currency", currency: "USD" }}
            label="Budget Used"
          />
          <Progress
            value={25}
            maxValue={100}
            showValueLabel
            valueLabel="25 of 100 tasks"
            label="Tasks Completed"
          />
        </DemoBox>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Progress"
          props={[
            { name: "value", type: "number", default: "0", description: "Current progress value" },
            { name: "minValue", type: "number", default: "0", description: "Minimum value" },
            { name: "maxValue", type: "number", default: "100", description: "Maximum value" },
            {
              name: "color",
              type: '"default" | "primary" | "secondary" | "success" | "warning" | "danger"',
              default: '"primary"',
              description: "Progress bar color",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Progress bar height",
            },
            { name: "label", type: "string", default: "-", description: "Label text" },
            {
              name: "showValueLabel",
              type: "boolean",
              default: "false",
              description: "Show percentage label",
            },
            { name: "valueLabel", type: "string", default: "-", description: "Custom value label" },
            {
              name: "isStriped",
              type: "boolean",
              default: "false",
              description: "Show striped pattern",
            },
            {
              name: "isIndeterminate",
              type: "boolean",
              default: "false",
              description: "Show indeterminate animation",
            },
            {
              name: "radius",
              type: '"none" | "sm" | "md" | "lg" | "full"',
              default: '"full"',
              description: "Border radius",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default ProgressDocs;
