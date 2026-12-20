import { useState } from "react";
import { Button, DatePicker } from "sabled";

export default function DueDate({ save }: { save: (day: string) => void }) {
  const [date, setDate] = useState<Date | null>(null);
  return (
    <>
      <DatePicker
        label="Due date"
        defaultMonth={new Date(2026, 0, 1)}
        value={date}
        onValueChange={setDate}
      />
      <Button disabled={!date} onClick={() => date && save(date.toISOString().slice(0, 10))}>
        Save
      </Button>
    </>
  );
}
