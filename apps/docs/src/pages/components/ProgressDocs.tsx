import { Progress } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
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

      <Section title="Colors and sizes">
        <Example
          className="space-y-4"
          code={`<Progress value={60} color="success" />
<Progress value={60} size="lg" />`}
        >
          {(["default", "primary", "secondary", "success", "warning", "danger"] as const).map(
            (c) => (
              <Progress key={c} value={60} color={c} aria-label={c} />
            ),
          )}
          <Progress value={60} size="sm" label="Small" />
          <Progress value={60} size="lg" label="Large" />
        </Example>
      </Section>

      <Section title="Label and value">
        <Example
          className="space-y-4"
          code={`<Progress value={75} label="Uploading files" showValueLabel />
<Progress value={25} label="Tasks" showValueLabel valueLabel="25 of 100 tasks" />
<Progress
  value={750}
  maxValue={1000}
  label="Budget used"
  showValueLabel
  formatOptions={{ style: "currency", currency: "USD" }}
/>`}
        >
          <Progress value={75} label="Uploading files" showValueLabel />
          <Progress value={25} label="Tasks" showValueLabel valueLabel="25 of 100 tasks" />
          <Progress
            value={750}
            maxValue={1000}
            label="Budget used"
            showValueLabel
            formatOptions={{ style: "currency", currency: "USD" }}
          />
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
        <p className="mb-4 text-ink-muted">
          <Tx mn={<>Хэзээ дуусах нь тодорхойгүй үед ашиглана.</>}>
            Use it when you don't know how much is left.
          </Tx>
        </p>
        <Example code={`<Progress indeterminate color="primary" />`}>
          <Progress indeterminate color="primary" />
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable of="Progress" />
      </Section>
    </div>
  );
};

export default ProgressDocs;
