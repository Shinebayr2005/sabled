import { Button, Fieldset, Input, Switch } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const FieldsetDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example
        playground="Fieldset"
        className="w-full max-w-md"
        code={`<Fieldset legend="Shipping address" description="Where should we send the order?">
  <Input label="Street" />
  <Input label="City" />
</Fieldset>`}
      >
        {(previewProps) => (
          <>
            <Fieldset
              legend="Shipping address"
              description="Where should we send the order?"
              {...previewProps}
            >
              <Input label="Street" />
              <Input label="City" />
            </Fieldset>
          </>
        )}
      </Example>
    </Section>
    <Section title="Variants">
      <Example
        className="grid w-full gap-4 md:grid-cols-2"
        code={`<Fieldset variant="filled" legend="Notifications">...</Fieldset>
<Fieldset variant="plain" legend="Danger zone">...</Fieldset>`}
      >
        <Fieldset variant="filled" legend="Notifications" gap="sm">
          <Switch defaultChecked>Product news</Switch>
          <Switch>Weekly digest</Switch>
        </Fieldset>
        <Fieldset variant="plain" legend="Danger zone" gap="sm">
          <p className="text-sm text-ink-muted">Deleting the project cannot be undone.</p>
          <Button color="danger" variant="flat" className="self-start">
            Delete project
          </Button>
        </Fieldset>
      </Example>
    </Section>
    <Section title="Disabled">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx mn={<>Идэвхгүй fieldset доторх бүх удирдлагыг браузерын түвшинд идэвхгүй болгоно.</>}>
          A disabled fieldset disables every control inside it, natively.
        </Tx>
      </p>
      <Example
        className="w-full max-w-md"
        code={`<Fieldset legend="Billing" disabled>...</Fieldset>`}
      >
        <Fieldset legend="Billing" disabled>
          <Input label="Card holder" defaultValue="Ada Lovelace" />
        </Fieldset>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Fieldset" />
    </Section>
  </div>
);

export default FieldsetDocs;
