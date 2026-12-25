import { useState } from "react";
import { Calendar, DatePicker } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

const today = new Date();
const inDays = (n: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n);

const Controlled = () => {
  const [date, setDate] = useState<Date | null>(inDays(3));
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <DatePicker label="Delivery date" value={date} onValueChange={setDate} />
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
        include={["variant", "size", "editable", "clearable", "required", "invalid", "disabled"]}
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
        <Tx
          mn={
            <>
              Календарьт сум товч өдөр, долоо хоногоор, Home болон End долоо хоногийн эхлэл, төгсгөл
              рүү, Page Up болон Page Down сараар (Shift-тэй бол жилээр) шилжинэ. Enter огноог
              сонгоно; Escape өөрчлөлтгүй хаана. Долоо хоног locale-ийн эхний өдрөөс эхэлнэ.
            </>
          }
        >
          In the calendar, arrow keys move by day and week, Home and End to the start and end of the
          week, Page Up and Page Down by month (with Shift, by year). Enter picks the date; Escape
          closes without changing it. Weeks start on the locale's first day.
        </Tx>
      </p>
    </Section>

    <Section title="Controlled">
      <Example
        code={`const [date, setDate] = useState<Date | null>(null);

<DatePicker label="Delivery date" value={date} onValueChange={setDate} />`}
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

    <Section title="Typing a date">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>editable</code> бол огноог календариас сонгохоос гадна гараар бичиж болно.{" "}
              <code>2026.12.25</code>, <code>26/12/25</code>, <code>20261225</code>,{" "}
              <code>12/25</code> (энэ жил), <code>2026 оны 12-р сарын 25</code> гэх мэтээр уншина.
              Enter дарах эсвэл талбараас гарахад утга болно. Огноо биш зүйл бичвэл үгийг нь үлдээж,
              алдааг хэлж, формыг илгээхийг зогсооно. Доош сум календарийг нээнэ.
            </>
          }
        >
          With <code>editable</code>, people can type the date as well as pick it. It reads{" "}
          <code>2026.12.25</code>, <code>20261225</code>, <code>12/25</code> (this year) and{" "}
          <code>Dec 25, 2026</code>, in the order the format or the locale uses, on Enter or when
          the field loses focus. Words that aren't a date stay in the field with an error, and the
          form isn't submitted. The down arrow opens the calendar.
        </Tx>
      </p>
      <Example
        className="grid gap-4 sm:grid-cols-2"
        code={`<DatePicker editable label="Birthday" placeholder="MM/DD/YYYY" format="MM/DD/YYYY" />
<DatePicker editable label="Төрсөн өдөр" locale="mn" placeholder="2026.12.25" format="YYYY.MM.DD" />`}
      >
        <DatePicker editable label="Birthday" placeholder="MM/DD/YYYY" format="MM/DD/YYYY" />
        <DatePicker
          editable
          label="Төрсөн өдөр"
          locale="mn"
          placeholder="2026.12.25"
          format="YYYY.MM.DD"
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
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>format</code>-оор огноог өөрийн хэвшсэн хэлбэрээр бичнэ. Загварт{" "}
              <code>YYYY YY</code> он, <code>MMMM MMM MM M</code> сар, <code>DD D</code> өдөр,{" "}
              <code>dddd ddd dd</code> гараг, <code>HH H hh h mm ss A</code> цагийг орлоно. Кирилл
              үгийг шууд, латин үгийг <code>[дөрвөлжин хаалтад]</code> бичнэ. Функц ч өгч болно.
              Форм илгээх утга үргэлж <code>YYYY-MM-DD</code> хэвээр байна.
            </>
          }
        >
          <code>format</code> writes the date the way your readers do. In a pattern,{" "}
          <code>YYYY YY</code> is the year, <code>MMMM MMM MM M</code> the month, <code>DD D</code>{" "}
          the day, <code>dddd ddd dd</code> the weekday and <code>HH H hh h mm ss A</code> the time.
          Put Latin words in <code>[brackets]</code>. It can also be a function. The value a form
          posts is always <code>YYYY-MM-DD</code>.
        </Tx>
      </p>
      <Example
        className="grid gap-4 sm:grid-cols-2"
        code={`<DatePicker label="Огноо" locale="mn" defaultValue={new Date()} />
<DatePicker label="Цэгтэй" locale="mn" format="YYYY.MM.DD" defaultValue={new Date()} />
<DatePicker label="Ташуу зураастай" locale="mn" format="YYYY/MM/DD" defaultValue={new Date()} />
<DatePicker label="Гарагтай" locale="mn" format="YYYY оны M сарын D, dddd" defaultValue={new Date()} />`}
      >
        <DatePicker label="Огноо" locale="mn" defaultValue={today} />
        <DatePicker label="Цэгтэй" locale="mn" format="YYYY.MM.DD" defaultValue={today} />
        <DatePicker label="Ташуу зураастай" locale="mn" format="YYYY/MM/DD" defaultValue={today} />
        <DatePicker
          label="Гарагтай"
          locale="mn"
          format="YYYY оны M сарын D, dddd"
          defaultValue={today}
        />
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
        <Tx
          mn={
            <>
              Сонгогч доторх календарь мөн экспортлогдсон бөгөөд огноо үргэлж харагдах хуудсанд
              зориулагдсан.
            </>
          }
        >
          The calendar inside the picker is exported too, for pages where a date is always visible.
        </Tx>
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
          <Tx
            mn={
              <>
                Талбар нь label болон утгаараа нэрлэгдсэн товч ("Due date, May 2, 2026"); Сум доош
                мөн календарийг нээнэ.
              </>
            }
          >
            The field is a button named by its label and value ("Due date, May 2, 2026"); Arrow Down
            opens the calendar too.
          </Tx>
        </li>
        <li>
          <Tx
            mn={
              <>
                Календарь нь өдрүүдийн grid бүхий dialog; өдөр бүр бүтнээрээ уншигдана ("Saturday,
                May 2, 2026"), өнөөдөр <code>aria-current="date"</code>-ээр тэмдэглэгдэж, сарын
                гарчиг өөрчлөгдөхөд зарлагдана.
              </>
            }
          >
            The calendar is a dialog with a grid of days; each day is read in full ("Saturday, May
            2, 2026"), today is marked <code>aria-current="date"</code>, and the month heading is
            announced as it changes.
          </Tx>
        </li>
        <li>
          <Tx
            mn={
              <>
                <code>name</code>-тэй үед нуугдмал input огноог <code>YYYY-MM-DD</code> хэлбэрээр
                илгээнэ.
              </>
            }
          >
            With <code>name</code>, a hidden input submits the date as <code>YYYY-MM-DD</code>.
          </Tx>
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
