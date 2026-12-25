import { useState } from "react";
import { DateTimePicker } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const DateTimePickerDocs = () => {
  const [d, setD] = useState<Date | null>(null);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>Нэг popup доторх календарь ба цагийн баганууд. Өдрийг солиход цаг хэвээр үлдэнэ.</>
            }
          >
            A calendar and time columns in one popup. Changing the day keeps the time.
          </Tx>
        </p>
        <Example
          playground="DateTimePicker"
          className="w-full max-w-xs"
          code={`const [when, setWhen] = useState<Date | null>(null);

<DateTimePicker label="Meeting" value={when} onValueChange={setWhen} minuteStep={15} />`}
        >
          {(previewProps) => (
            <>
              <div className="flex w-full flex-col gap-2">
                <DateTimePicker
                  label="Meeting"
                  value={d}
                  onValueChange={setD}
                  minuteStep={15}
                  {...previewProps}
                />
                <span className="text-sm text-ink-muted">Value: {d ? d.toString() : "null"}</span>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="12-hour clock">
        <Example className="w-full max-w-xs" code={`<DateTimePicker label="Deadline" hour12 />`}>
          <DateTimePicker label="Deadline" hour12 variant="outlined" />
        </Example>
      </Section>
      <Section title="Format">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={<>Загварын тэмдэгтүүд DatePicker-ийнхтэй ижил. Форм илгээх утга өөрчлөгдөхгүй.</>}
          >
            Patterns use the same tokens as DatePicker. The value a form posts doesn't change.
          </Tx>
        </p>
        <Example
          className="w-full max-w-xs"
          code={`<DateTimePicker label="Уулзалт" locale="mn" format="YYYY.MM.DD HH:mm" defaultValue={new Date()} />`}
        >
          <DateTimePicker
            label="Уулзалт"
            locale="mn"
            format="YYYY.MM.DD HH:mm"
            defaultValue={new Date(2026, 11, 25, 14, 30)}
          />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="DateTimePicker" />
      </Section>
    </div>
  );
};

export default DateTimePickerDocs;
