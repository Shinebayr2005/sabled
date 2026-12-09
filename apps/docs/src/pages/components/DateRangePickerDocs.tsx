import { useState } from "react";
import { DateRangePicker, rangePresets, type DateRange } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const DateRangePickerDocs = () => {
  const [r, setR] = useState<DateRange | null>(null);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          Click the first day, then the last; the range previews as you hover or move with the arrow
          keys.
        </p>
        <Example
          className="w-full max-w-sm"
          code={`const [range, setRange] = useState<DateRange | null>(null);

<DateRangePicker label="Stay" value={range} onValueChange={setRange} />`}
        >
          <div className="flex w-full flex-col gap-2">
            <DateRangePicker label="Stay" value={r} onValueChange={setR} />
            <span className="text-sm text-ink-muted">
              Value: {r ? `${r.start.toDateString()} → ${r.end.toDateString()}` : "null"}
            </span>
          </div>
        </Example>
      </Section>
      <Section title="Presets">
        <p className="mb-4 text-sm text-ink-muted">
          A preset value can be a function, so "Last 7 days" is worked out when it is clicked.
        </p>
        <Example
          className="w-full max-w-sm"
          code={`<DateRangePicker
  label="Report period"
  presets={[
    rangePresets.lastDays(7),
    rangePresets.lastDays(30),
    rangePresets.thisMonth(),
    rangePresets.lastMonth(),
  ]}
/>`}
        >
          <DateRangePicker
            label="Report period"
            presets={[
              rangePresets.lastDays(7),
              rangePresets.lastDays(30),
              rangePresets.thisMonth(),
              rangePresets.lastMonth(),
            ]}
          />
        </Example>
      </Section>
      <Section title="Limits">
        <Example
          className="w-full max-w-sm"
          code={`<DateRangePicker label="Booking" minValue={new Date()} maxDays={14} />`}
        >
          <DateRangePicker
            label="Booking"
            minValue={new Date()}
            maxDays={14}
            description="Up to 14 nights, from today."
          />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="DateRangePicker" />
      </Section>
    </div>
  );
};

export default DateRangePickerDocs;
