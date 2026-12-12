import { Meter } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const MeterDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Ажлын явц биш, мэдэгдэж буй хүрээн доторх түвшин (тэр нь Progress). <code>low</code>,
              <code> high</code>, <code>optimum</code>-тай үед өнгө нь HTML-ийн meter шиг бүсээ
              дагана.
            </>
          }
        >
          A level inside a known range, not a task in progress (that's Progress). With{" "}
          <code>low</code>,<code> high</code> and <code>optimum</code> the colour follows the zone,
          like HTML's meter.
        </Tx>
      </p>
      <Example
        playground="Meter"
        className="w-full"
        code={`<Meter label="Storage" value={8.6} maxValue={10} high={8} optimum="low" valueLabel="8.6 of 10 GB" />`}
      >
        {(previewProps) => (
          <>
            <div className="flex w-full max-w-md flex-col gap-5">
              <Meter
                label="Storage"
                value={8.6}
                maxValue={10}
                low={5}
                high={8}
                optimum="low"
                valueLabel="8.6 of 10 GB"
                {...previewProps}
              />
              <Meter label="Battery" value={64} low={20} high={80} optimum="high" />
              <Meter
                label="Password strength"
                value={2}
                maxValue={4}
                low={2}
                high={3}
                optimum="high"
                valueLabel="Fair"
                size="sm"
              />
              <Meter label="CPU" value={35} color="primary" size="lg" />
            </div>
          </>
        )}
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Meter" />
    </Section>
  </div>
);

export default MeterDocs;
