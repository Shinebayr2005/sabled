import { useState } from "react";
import { Slider } from "sabled";
import { Playground } from "../../components/Playground";
import type { SliderValue } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const Controlled = () => {
  const [value, setValue] = useState<SliderValue>(40);
  const [committed, setCommitted] = useState<SliderValue>(40);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Slider label="Brightness" value={value} onChange={setValue} onChangeEnd={setCommitted} />
      <p className="text-sm text-ink-muted">
        onChange: <code>{String(value)}</code> · onChangeEnd: <code>{String(committed)}</code>
      </p>
    </div>
  );
};

const SliderDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Slider"
        component={Slider as never}
        include={["color", "size", "showValue", "showSteps", "showTooltip", "isDisabled"]}
        fixedProps={{ label: "Volume", defaultValue: 40, step: 10 }}
        fixedCode={['label="Volume"', "defaultValue={40}", "step={10}"]}
        frame={(node) => <div className="w-full max-w-sm">{node}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <Example className="max-w-md" code={`<Slider label="Volume" defaultValue={30} />`}>
        <Slider label="Volume" defaultValue={30} />
      </Example>
    </Section>

    <Section title="Range">
      <p className="leading-relaxed text-ink-muted">
        Pass a pair to get two thumbs. They can meet but not pass each other. Pressing the track
        moves the nearest thumb.
      </p>
      <Example
        className="max-w-md"
        code={`<Slider
  label="Price"
  defaultValue={[200, 800]}
  max={1000}
  step={50}
  formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
/>`}
      >
        <Slider
          label="Price"
          defaultValue={[200, 800]}
          max={1000}
          step={50}
          formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        />
      </Example>
    </Section>

    <Section title="Marks and steps">
      <Example
        className="flex max-w-md flex-col gap-8"
        code={`<Slider
  label="Temperature"
  defaultValue={21}
  min={16}
  max={28}
  marks={[{ value: 16, label: "16°" }, { value: 22, label: "22°" }, { value: 28, label: "28°" }]}
  showTooltip
/>
<Slider aria-label="Rating" defaultValue={3} min={1} max={5} showSteps showValue={false} />`}
      >
        <Slider
          label="Temperature"
          defaultValue={21}
          min={16}
          max={28}
          marks={[
            { value: 16, label: "16°" },
            { value: 22, label: "22°" },
            { value: 28, label: "28°" },
          ]}
          showTooltip
        />
        <Slider aria-label="Rating" defaultValue={3} min={1} max={5} showSteps showValue={false} />
      </Example>
    </Section>

    <Section title="Controlled">
      <p className="leading-relaxed text-ink-muted">
        <code>onChange</code> fires while dragging; <code>onChangeEnd</code> once, when the pointer
        is released or a key is pressed. Save or fetch in <code>onChangeEnd</code>.
      </p>
      <Example
        code={`const [value, setValue] = useState<SliderValue>(40);

<Slider label="Brightness" value={value} onChange={setValue} onChangeEnd={save} />`}
      >
        <Controlled />
      </Example>
    </Section>

    <Section title="Colors and sizes">
      <Example
        className="flex max-w-md flex-col gap-6"
        code={`<Slider color="default" size="sm" … />
<Slider color="success" size="md" … />
<Slider color="danger" size="lg" … />`}
      >
        <Slider label="Default, small" color="default" size="sm" defaultValue={25} />
        <Slider label="Success, medium" color="success" defaultValue={50} />
        <Slider label="Danger, large" color="danger" size="lg" defaultValue={75} />
        <Slider label="Disabled" isDisabled defaultValue={40} />
      </Example>
    </Section>

    <Section title="Accessibility">
      <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-ink-muted">
        <li>
          Each thumb is a <code>slider</code>: arrow keys move one step, Page Up and Page Down a
          tenth of the range, Home and End to the ends.
        </li>
        <li>
          Range thumbs are named "Minimum" and "Maximum"; change them with <code>thumbLabels</code>.
        </li>
        <li>
          Screen readers hear the formatted value (<code>formatOptions</code>), e.g. "$200".
        </li>
        <li>
          With <code>name</code>, hidden inputs carry the value in a regular form submit.
        </li>
      </ul>
    </Section>

    <Section title="API Reference">
      <PropTable of="Slider" />
    </Section>
  </div>
);

export default SliderDocs;
