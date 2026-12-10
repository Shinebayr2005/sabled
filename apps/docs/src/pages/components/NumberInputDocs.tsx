import { useState } from "react";
import { NumberInput } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const Controlled = () => {
  const [guests, setGuests] = useState<number | null>(2);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <NumberInput label="Guests" value={guests} onValueChange={setGuests} min={1} max={8} />
      <p className="text-sm text-ink-muted">
        Value: <code>{String(guests)}</code>
      </p>
    </div>
  );
};

const NumberInputDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="NumberInput"
        component={NumberInput as never}
        include={["variant", "size", "radius", "hideStepper", "invalid", "disabled", "readOnly"]}
        fixedProps={{ label: "Quantity", defaultValue: 2, min: 0, max: 10 }}
        fixedCode={['label="Quantity"', "defaultValue={2}", "min={0}", "max={10}"]}
        frame={(node) => <div className="w-full max-w-xs">{node}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        className="max-w-xs"
        code={`<NumberInput label="Quantity" defaultValue={1} min={1} max={99} />`}
      >
        <NumberInput label="Quantity" defaultValue={1} min={1} max={99} />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        Arrow keys step by <code>step</code>; hold Shift, or use Page Up and Page Down, to move ten
        steps. Home and End jump to <code>min</code> and <code>max</code>. Typed values are kept to
        the limits when the field loses focus. Press and hold a stepper button to keep counting.
      </p>
    </Section>

    <Section title="Formatting">
      <p className="leading-relaxed text-ink-muted">
        <code>formatOptions</code> takes the options of <code>Intl.NumberFormat</code>. The
        formatted value shows when the field isn't focused; while typing you edit the plain number.
      </p>
      <Example
        className="grid gap-4 sm:grid-cols-3"
        code={`<NumberInput
  label="Price"
  defaultValue={24.5}
  step={0.5}
  formatOptions={{ style: "currency", currency: "USD" }}
/>
<NumberInput
  label="Discount"
  defaultValue={0.15}
  step={0.05}
  min={0}
  max={1}
  formatOptions={{ style: "percent" }}
/>
<NumberInput label="Weight" defaultValue={1250} locale="de-DE" endContent="g" />`}
      >
        <NumberInput
          label="Price"
          defaultValue={24.5}
          step={0.5}
          formatOptions={{ style: "currency", currency: "USD" }}
        />
        <NumberInput
          label="Discount"
          defaultValue={0.15}
          step={0.05}
          min={0}
          max={1}
          formatOptions={{ style: "percent" }}
        />
        <NumberInput label="Weight" defaultValue={1250} locale="de-DE" endContent="g" />
      </Example>
    </Section>

    <Section title="Controlled">
      <Example
        code={`const [guests, setGuests] = useState<number | null>(2);

<NumberInput label="Guests" value={guests} onValueChange={setGuests} min={1} max={8} />`}
      >
        <Controlled />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        An empty field is <code>null</code>, not <code>0</code>, so you can tell "not filled in"
        from zero.
      </p>
    </Section>

    <Section title="Variants and sizes">
      <Example
        className="grid gap-4 sm:grid-cols-3"
        code={`<NumberInput variant="filled" label="Filled" />
<NumberInput variant="outlined" label="Outlined" />
<NumberInput variant="faded" label="Faded" />
<NumberInput variant="underlined" label="Underlined" />
<NumberInput variant="borderless" label="Borderless" />`}
      >
        <NumberInput variant="filled" label="Filled" defaultValue={3} />
        <NumberInput variant="outlined" label="Outlined" defaultValue={3} />
        <NumberInput variant="faded" label="Faded" defaultValue={3} />
        <NumberInput variant="underlined" label="Underlined" defaultValue={3} />
        <NumberInput variant="borderless" label="Borderless" defaultValue={3} />
      </Example>
      <Example
        className="grid items-end gap-4 sm:grid-cols-3"
        code={`<NumberInput size="sm" label="Small" />
<NumberInput size="md" label="Medium" />
<NumberInput size="lg" label="Large" />`}
      >
        <NumberInput size="sm" label="Small" defaultValue={3} />
        <NumberInput size="md" label="Medium" defaultValue={3} />
        <NumberInput size="lg" label="Large" defaultValue={3} />
      </Example>
    </Section>

    <Section title="States">
      <Example
        className="grid gap-4 sm:grid-cols-3"
        code={`<NumberInput label="Seats" description="Up to 20 per team." max={20} />
<NumberInput label="Age" invalid errorMessage="You must be 18 or older." defaultValue={16} />
<NumberInput label="Locked" disabled defaultValue={5} />`}
      >
        <NumberInput label="Seats" description="Up to 20 per team." max={20} defaultValue={5} />
        <NumberInput
          label="Age"
          invalid
          errorMessage="You must be 18 or older."
          defaultValue={16}
        />
        <NumberInput label="Locked" disabled defaultValue={5} />
      </Example>
    </Section>

    <Section title="Accessibility">
      <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-ink-muted">
        <li>
          The field is a <code>spinbutton</code> with its value, limits and formatted text exposed.
        </li>
        <li>
          The stepper buttons stay out of the Tab order (the arrow keys do the same job), so Tab
          moves straight to the next field.
        </li>
        <li>On phones a numeric keypad opens.</li>
      </ul>
    </Section>

    <Section title="API Reference">
      <PropTable of="NumberInput" />
    </Section>
  </div>
);

export default NumberInputDocs;
