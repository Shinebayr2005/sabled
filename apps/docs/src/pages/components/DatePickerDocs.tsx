import { useState } from "react";
import { Calendar, DatePicker } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";

const today = new Date();
const inDays = (n: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n);

const Controlled = () => {
  const [date, setDate] = useState<Date | null>(inDays(3));
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <DatePicker label="Delivery date" value={date} onChange={setDate} />
      <p className="text-sm text-ink-muted">
        Value: <code>{date ? date.toDateString() : "null"}</code>
      </p>
    </div>
  );
};

const DatePickerDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="DatePicker"
        component={DatePicker as never}
        include={["variant", "size", "clearable", "required", "invalid", "disabled"]}
        fixedProps={{ label: "Start date", errorMessage: "Pick a date" }}
        fixedCode={['label="Start date"']}
        frame={(n) => <div className="w-full max-w-xs">{n}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <Example className="max-w-xs" code={`<DatePicker label="Due date" />`}>
        <DatePicker label="Due date" />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        In the calendar, arrow keys move by day and week, Home and End to the start and end of the
        week, Page Up and Page Down by month (with Shift, by year). Enter picks the date; Escape
        closes without changing it. Weeks start on the locale's first day.
      </p>
    </Section>

    <Section title="Controlled">
      <Example
        code={`const [date, setDate] = useState<Date | null>(null);

<DatePicker label="Delivery date" value={date} onChange={setDate} />`}
      >
        <Controlled />
      </Example>
    </Section>

    <Section title="Limits and unavailable days">
      <Example
        className="max-w-xs"
        code={`<DatePicker
  label="Appointment"
  minValue={new Date()}
  maxValue={inDays(60)}
  isDateUnavailable={(d) => d.getDay() === 0 || d.getDay() === 6}
  description="Weekdays in the next two months"
/>`}
      >
        <DatePicker
          label="Appointment"
          minValue={today}
          maxValue={inDays(60)}
          isDateUnavailable={(d) => d.getDay() === 0 || d.getDay() === 6}
          description="Weekdays in the next two months"
        />
      </Example>
    </Section>

    <Section title="Format and locale">
      <Example
        className="grid gap-4 sm:grid-cols-2"
        code={`<DatePicker label="Long format" formatOptions={{ dateStyle: "full" }} defaultValue={new Date()} />
<DatePicker label="Datum" locale="de-DE" defaultValue={new Date()} />`}
      >
        <DatePicker
          label="Long format"
          formatOptions={{ dateStyle: "full" }}
          defaultValue={today}
        />
        <DatePicker label="Datum" locale="de-DE" defaultValue={today} placeholder="Datum wählen" />
      </Example>
    </Section>

    <Section title="Variants and states">
      <Example
        className="grid gap-4 sm:grid-cols-3"
        code={`<DatePicker variant="filled" label="Filled" />
<DatePicker variant="faded" label="Faded" />
<DatePicker variant="outlined" label="Outlined" />
<DatePicker variant="underlined" label="Underlined" />
<DatePicker variant="borderless" label="Borderless" />`}
      >
        <DatePicker variant="filled" label="Filled" />
        <DatePicker variant="faded" label="Faded" />
        <DatePicker variant="outlined" label="Outlined" />
        <DatePicker variant="underlined" label="Underlined" />
        <DatePicker variant="borderless" label="Borderless" />
      </Example>
      <Example
        className="grid gap-4 sm:grid-cols-3"
        code={`<DatePicker variant="outlined" label="Outlined" />
<DatePicker label="Start" required invalid errorMessage="Pick a start date" />
<DatePicker label="Locked" disabled defaultValue={new Date()} />`}
      >
        <DatePicker variant="outlined" label="Outlined" />
        <DatePicker label="Start" required invalid errorMessage="Pick a start date" />
        <DatePicker label="Locked" disabled defaultValue={today} />
      </Example>
    </Section>

    <Section title="Calendar on its own">
      <p className="leading-relaxed text-ink-muted">
        The calendar inside the picker is exported too, for pages where a date is always visible.
      </p>
      <Example code={`<Calendar defaultValue={new Date()} onChange={setDate} />`}>
        <div className="rounded-xl border border-line p-3">
          <Calendar defaultValue={today} aria-label="Pick a day" />
        </div>
      </Example>
    </Section>

    <Section title="Accessibility">
      <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-ink-muted">
        <li>
          The field is a button named by its label and value ("Due date, May 2, 2026"); Arrow Down
          opens the calendar too.
        </li>
        <li>
          The calendar is a dialog with a grid of days; each day is read in full ("Saturday, May 2,
          2026"), today is marked <code>aria-current="date"</code>, and the month heading is
          announced as it changes.
        </li>
        <li>
          With <code>name</code>, a hidden input submits the date as <code>YYYY-MM-DD</code>.
        </li>
      </ul>
    </Section>

    <Section title="API Reference">
      <PropTable of="DatePicker" />
      <PropTable of="Calendar" />
    </Section>
  </div>
);

export default DatePickerDocs;
