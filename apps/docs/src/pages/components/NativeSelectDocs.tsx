import { NativeSelect } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const options = ["Ulaanbaatar", "Erdenet", "Darkhan", "Khovd"];

const NativeSelectDocs = () => (
  <div>
    <Section title="Playground">
      <p className="mb-4 text-sm text-ink-muted">
        The browser's own select: the system picker on phones, no popup code. Use{" "}
        <a href="/components/select">Select</a> when you need search, icons or multiple values.
      </p>
      <Playground
        of="NativeSelect"
        component={NativeSelect as never}
        include={["variant", "size", "color", "radius", "invalid", "disabled", "required"]}
        fixedProps={{ label: "City", options, placeholder: "Choose a city" }}
        fixedCode={['label="City"', "options={options}", 'placeholder="Choose a city"']}
        frame={(node) => <div className="w-full max-w-xs">{node}</div>}
      />
    </Section>
    <Section title="Groups">
      <Example
        className="w-full max-w-xs"
        code={`<NativeSelect
  label="Time zone"
  options={[
    { group: "Asia", options: ["Ulaanbaatar", "Tokyo"] },
    { group: "Europe", options: ["Berlin", "London"] },
  ]}
/>`}
      >
        <NativeSelect
          label="Time zone"
          options={[
            { group: "Asia", options: ["Ulaanbaatar", "Tokyo"] },
            { group: "Europe", options: ["Berlin", "London"] },
          ]}
        />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="NativeSelect" />
    </Section>
  </div>
);

export default NativeSelectDocs;
