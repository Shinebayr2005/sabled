import { Button, Input, InputAddon, InputGroup, Select } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const InputGroupDocs = () => (
  <div>
    <Section title="Addons">
      <Example
        playground="InputGroup"
        className="flex w-full max-w-md flex-col gap-3"
        code={`<InputGroup>
  <InputAddon>https://</InputAddon>
  <Input aria-label="Domain" variant="outlined" placeholder="example.com" />
  <InputAddon>.mn</InputAddon>
</InputGroup>`}
      >
        {(previewProps) => (
          <>
            <InputGroup aria-label="Website" {...previewProps}>
              <InputAddon>https://</InputAddon>
              <Input aria-label="Domain" variant="outlined" placeholder="example" />
              <InputAddon>.mn</InputAddon>
            </InputGroup>
            <InputGroup aria-label="Weight">
              <Input aria-label="Weight" variant="outlined" type="number" defaultValue="72" />
              <InputAddon>kg</InputAddon>
            </InputGroup>
          </>
        )}
      </Example>
    </Section>
    <Section title="With a button or select">
      <Example
        className="flex w-full max-w-md flex-col gap-3"
        code={`<InputGroup>
  <Input aria-label="Email" variant="outlined" placeholder="you@example.com" />
  <Button color="primary">Subscribe</Button>
</InputGroup>`}
      >
        <InputGroup aria-label="Newsletter">
          <Input aria-label="Email" variant="outlined" placeholder="you@example.com" />
          <Button color="primary">Subscribe</Button>
        </InputGroup>
        <InputGroup aria-label="Price">
          <Select
            aria-label="Currency"
            variant="outlined"
            classNames={{ base: "w-28 shrink-0" }}
            defaultValue="mnt"
            options={[
              { value: "mnt", label: "MNT" },
              { value: "usd", label: "USD" },
            ]}
          />
          <Input aria-label="Amount" variant="outlined" placeholder="0" />
        </InputGroup>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="InputGroup" />
      <PropTable of="InputAddon" />
    </Section>
  </div>
);

export default InputGroupDocs;
