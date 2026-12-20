import { useState } from "react";
import { Button, Select } from "sabled";

const cities = [
  { value: 11, label: "Ulaanbaatar" },
  { value: 22, label: "Darkhan" },
  { value: 33, label: "Erdenet" },
];

export default function Cities({ saveCities }: { saveCities: (ids: number[]) => void }) {
  const [ids, setIds] = useState<number[]>([11]);
  return (
    <>
      <Select
        label="Cities"
        multiple
        searchable
        clearable
        options={cities}
        value={ids}
        onValueChange={(value) => {
          const list = Array.isArray(value) ? value : [value];
          setIds(list.filter((id): id is number => typeof id === "number"));
        }}
      />
      <Button onClick={() => saveCities(ids)}>Save</Button>
    </>
  );
}
