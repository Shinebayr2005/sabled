import { useState } from "react";
import { TimePicker } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const TimePickerDocs = () => {
  const [t, setT] = useState<string | null>("09:30");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Багана бүр listbox: цаг, минут хооронд Tab, солиход сум. Утга үргэлж 24 цагийн
                "HH:mm" string.
              </>
            }
          >
            Each column is a listbox: Tab between hours and minutes, arrows to change. The value is
            always a 24-hour "HH:mm" string.
          </Tx>
        </p>
        <Example
          playground="TimePicker"
          className="w-full max-w-xs"
          code={`const [time, setTime] = useState("09:30");

<TimePicker label="Start" value={time} onValueChange={setTime} />`}
        >
          {(previewProps) => (
            <>
              <div className="flex w-full flex-col gap-2">
                <TimePicker label="Start" value={t} onValueChange={setT} {...previewProps} />
                <span className="text-sm text-ink-muted">Value: {String(t)}</span>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="12-hour clock, steps and limits">
        <Example
          className="w-full max-w-xs"
          code={`<TimePicker label="Pickup" hour12 minuteStep={15} minTime="08:00" maxTime="18:00" />`}
        >
          <TimePicker label="Pickup" hour12 minuteStep={15} minTime="08:00" maxTime="18:00" />
        </Example>
      </Section>
      <Section title="With seconds">
        <Example
          className="w-full max-w-xs"
          code={`<TimePicker label="Lap" withSeconds variant="outlined" />`}
        >
          <TimePicker label="Lap" withSeconds variant="outlined" defaultValue="00:01:30" />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="TimePicker" />
      </Section>
    </div>
  );
};

export default TimePickerDocs;
