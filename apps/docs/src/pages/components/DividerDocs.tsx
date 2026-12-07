import { Divider } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const DividerDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Divider"
        component={Divider as never}
        include={["orientation", "variant", "labelPlacement"]}
        children="OR"
        frame={(node) => (
          <div className="flex h-24 w-full max-w-sm items-center justify-center">{node}</div>
        )}
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        code={`<p>Account</p>
<Divider className="my-3" />
<p>Billing</p>`}
      >
        <div className="w-full max-w-sm text-sm text-ink">
          <p className="font-medium">Account</p>
          <p className="text-ink-muted">Name, email and password.</p>
          <Divider className="my-3" />
          <p className="font-medium">Billing</p>
          <p className="text-ink-muted">Plan, invoices and payment method.</p>
        </div>
      </Example>
    </Section>

    <Section title="With label">
      <Example
        className="flex w-full max-w-sm flex-col gap-6"
        code={`<Divider>or continue with</Divider>
<Divider labelPlacement="start">Today</Divider>
<Divider labelPlacement="end">End of results</Divider>`}
      >
        <Divider>or continue with</Divider>
        <Divider labelPlacement="start">Today</Divider>
        <Divider labelPlacement="end">End of results</Divider>
      </Example>
    </Section>

    <Section title="Vertical">
      <Example
        code={`<div className="flex items-center text-sm">
  <a href="#">Docs</a>
  <Divider orientation="vertical" />
  <a href="#">Pricing</a>
  <Divider orientation="vertical" />
  <a href="#">Blog</a>
</div>`}
      >
        <div className="flex items-center text-sm text-ink">
          <span>Docs</span>
          <Divider orientation="vertical" />
          <span>Pricing</span>
          <Divider orientation="vertical" />
          <span>Blog</span>
        </div>
      </Example>
    </Section>

    <Section title="Variants">
      <Example
        className="flex w-full max-w-sm flex-col gap-6"
        code={`<Divider variant="solid" />
<Divider variant="dashed" />
<Divider variant="dotted" />`}
      >
        <Divider variant="solid" />
        <Divider variant="dashed" />
        <Divider variant="dotted" />
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable
        of="Divider"
        props={[
          { name: "orientation", type: "", description: "Direction of the line." },
          { name: "variant", type: "", description: "Line style." },
        ]}
      />
    </Section>
  </div>
);

export default DividerDocs;
