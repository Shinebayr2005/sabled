import { Progress } from "sabled";
import { Playground } from "../../components/Playground";
import { CodeBlock, Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const ProgressDocs = () => {
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Progress"
          component={Progress as never}
          include={[
            "variant",
            "color",
            "size",
            "radius",
            "label",
            "showValueLabel",
            "indeterminate",
            "striped",
            "disabled",
          ]}
          initial={{ label: "Uploading" }}
          fixedProps={{ value: 60 }}
          fixedCode={["value={60}"]}
          frame={(node) => <div className="w-full max-w-sm">{node}</div>}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          className="space-y-4"
          code={`<Progress value={30} />
<Progress value={50} />
<Progress value={80} />`}
        >
          <Progress value={30} />
          <Progress value={50} />
          <Progress value={80} />
        </Example>
      </Section>

      <Section title="Colors">
        <Example
          className="space-y-4"
          code={`<Progress value={60} color="default" />
<Progress value={60} color="primary" />
<Progress value={60} color="secondary" />
<Progress value={60} color="success" />
<Progress value={60} color="warning" />
<Progress value={60} color="danger" />`}
        >
          <Progress value={60} color="default" />
          <Progress value={60} color="primary" />
          <Progress value={60} color="secondary" />
          <Progress value={60} color="success" />
          <Progress value={60} color="warning" />
          <Progress value={60} color="danger" />
        </Example>
      </Section>

      <Section title="Sizes">
        <Example
          className="space-y-6"
          code={`<Progress value={60} size="sm" />
<Progress value={60} size="md" />
<Progress value={60} size="lg" />`}
        >
          <Progress value={60} size="sm" label="Small" />
          <Progress value={60} size="md" label="Medium" />
          <Progress value={60} size="lg" label="Large" />
        </Example>
      </Section>

      <Section title="With Label">
        <Example
          className="space-y-4"
          code={`<Progress value={45} label="Loading..." />
<Progress value={75} label="Uploading files" showValueLabel />`}
        >
          <Progress value={45} label="Loading..." />
          <Progress value={75} label="Uploading files" showValueLabel />
        </Example>
      </Section>

      <Section title="Show Value">
        <Example className="space-y-4" code={`<Progress value={65} showValueLabel />`}>
          <Progress value={65} showValueLabel />
          <Progress value={100} showValueLabel color="success" />
        </Example>
      </Section>

      <Section title="Striped">
        <Example
          className="space-y-4"
          code={`<Progress value={60} striped />
<Progress value={60} animated />`}
        >
          <Progress value={60} striped />
          <Progress value={60} striped color="primary" />
          <Progress value={60} striped color="success" />
          <Progress value={60} animated aria-label="Moving stripes" />
        </Example>
      </Section>

      <Section title="Steps">
        <p className="leading-relaxed text-ink-muted">
          <Tx
            mn={
              <>
                <code>steps</code> зураас эсвэл цагиргийг тэнцүү хэсгүүдэд хуваана.
              </>
            }
          >
            <code>steps</code> splits the bar or ring into equal parts.
          </Tx>
        </p>

        <Example
          className="space-y-4"
          code={`<Progress value={3} maxValue={5} steps={5} label="Setup" valueLabel="3 of 5" />
<Progress type="circular" size="lg" value={3} maxValue={5} steps={5} valueLabel="3/5" />`}
        >
          <Progress value={3} maxValue={5} steps={5} label="Setup" valueLabel="3 of 5" />
          <Progress type="circular" size="lg" value={3} maxValue={5} steps={5} valueLabel="3/5" />
        </Example>
      </Section>

      <Section title="Buffer">
        <p className="leading-relaxed text-ink-muted">
          <Tx
            mn={
              <>
                <code>valueBuffer</code> үндсэн утгын ард бүдэг хоёр дахь утга зурна, ж.нь татагдсан
                видео.
              </>
            }
          >
            <code>valueBuffer</code> draws a second, paler value behind the first, e.g. how much of
            a video is loaded.
          </Tx>
        </p>

        <Example
          className="space-y-4"
          code={`<Progress value={35} valueBuffer={70} label="Playing" />`}
        >
          <Progress value={35} valueBuffer={70} label="Playing" />
        </Example>
      </Section>

      <Section title="Indeterminate">
        <Example
          className="space-y-4"
          code={`<Progress indeterminate color="primary" />
<Progress indeterminate color="secondary" />`}
        >
          <Progress indeterminate color="primary" />
          <Progress indeterminate color="secondary" />
        </Example>
        <div className="mt-4">
          <p className="text-ink-muted mb-2">
            <Tx mn={<>Дуусах хувь тодорхойгүй үед indeterminate progress ашигла.</>}>
              Use indeterminate progress when the completion percentage is unknown.
            </Tx>
          </p>
          <CodeBlock code={`<Progress indeterminate color="primary" />`} />
        </div>
      </Section>

      <Section title="Custom Value Format">
        <Example
          className="space-y-4"
          code={`<Progress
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
/>`}
        >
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
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable of="Progress" />
      </Section>
    </div>
  );
};

export default ProgressDocs;
