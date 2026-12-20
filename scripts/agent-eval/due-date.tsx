import { useState } from "react";
import { Button, DatePicker } from "sabled";

const day = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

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
      <Button disabled={!date} onClick={() => date && save(day(date))}>
        Save
      </Button>
    </>
  );
}
