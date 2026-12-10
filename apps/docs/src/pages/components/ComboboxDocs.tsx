import { useState } from "react";
import { Autocomplete, Combobox } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const countries = [
  { value: "mn", label: "Mongolia", group: "Asia" },
  { value: "jp", label: "Japan", group: "Asia" },
  { value: "kr", label: "South Korea", group: "Asia" },
  { value: "de", label: "Germany", group: "Europe" },
  { value: "fr", label: "France", group: "Europe" },
  { value: "is", label: "Iceland", group: "Europe", disabled: true },
  { value: "br", label: "Brazil", group: "Americas" },
  { value: "ca", label: "Canada", group: "Americas" },
];
const cities = ["Ulaanbaatar", "Erdenet", "Darkhan", "Tokyo", "Seoul", "Berlin", "Paris"];

const ComboboxDocs = () => {
  const [v, setV] = useState<string | null>("mn");
  const [city, setCity] = useState<string | null>(null);
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Combobox"
          component={Combobox as never}
          include={["variant", "size", "color", "clearable", "invalid", "disabled", "required"]}
          fixedProps={{ label: "Country", options: countries, placeholder: "Type a country" }}
          fixedCode={['label="Country"', "options={countries}", 'placeholder="Type a country"']}
          frame={(node) => <div className="w-full max-w-xs">{node}</div>}
        />
      </Section>
      <Section title="Controlled, with groups">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Хатуу: утга үргэлж сонголтуудын нэг байна. Юутай ч таарахгүй текст талбараас focus
                гарахад буцаж сэргэнэ.
              </>
            }
          >
            Strict: the value is always one of the options. Text that matches nothing snaps back
            when the field loses focus.
          </Tx>
        </p>
        <Example
          className="flex w-full max-w-xs flex-col gap-2"
          code={`const [value, setValue] = useState("mn");

<Combobox label="Country" options={countries} value={value} onValueChange={setValue} />`}
        >
          <Combobox label="Country" options={countries} value={v} onValueChange={setV} />
          <span className="text-sm text-ink-muted">Value: {v ?? "null"}</span>
        </Example>
      </Section>
      <Section title="Autocomplete">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx mn={<>Сонголт санал болгох боловч хүний бичсэнийг хадгална.</>}>
            Suggests options but keeps whatever the person types.
          </Tx>
        </p>
        <Example
          className="flex w-full max-w-xs flex-col gap-2"
          code={`<Autocomplete label="City" options={cities} onValueChange={setCity} />`}
        >
          <Autocomplete
            label="City"
            options={cities}
            onValueChange={setCity}
            placeholder="Any city"
          />
          <span className="text-sm text-ink-muted">Value: {city ?? "null"}</span>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Combobox" />
      </Section>
    </div>
  );
};

export default ComboboxDocs;
