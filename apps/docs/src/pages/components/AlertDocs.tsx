import { useState } from "react";
import { Alert, Button } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const colors = ["default", "primary", "secondary", "success", "warning", "danger"] as const;

const Closable = () => {
  const [visible, setVisible] = useState(true);
  return visible ? (
    <Alert
      color="success"
      title="Changes saved"
      description="Your profile is now visible to your team."
      closable
      visible={visible}
      onClose={() => setVisible(false)}
    />
  ) : (
    <Button size="sm" variant="outlined" onClick={() => setVisible(true)}>
      Show the alert again
    </Button>
  );
};

const AlertDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Alert"
        component={Alert as never}
        include={["variant", "color", "radius", "hideIcon", "closable"]}
        fixedProps={{ title: "Heads up", description: "Your trial ends in 3 days." }}
        fixedCode={['title="Heads up"', 'description="Your trial ends in 3 days."']}
        frame={(node) => <div className="w-full max-w-md">{node}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        code={`<Alert
  title="Scheduled maintenance"
  description="The dashboard will be read-only on Sunday from 02:00 to 03:00 UTC."
/>`}
      >
        <Alert
          title="Scheduled maintenance"
          description="The dashboard will be read-only on Sunday from 02:00 to 03:00 UTC."
        />
      </Example>
    </Section>

    <Section title="Colors">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Өнгө бүр өөрийн дүрс тэмдэгтэй. <code className="prose-code">warning</code> болон{" "}
              <code className="prose-code">danger</code> нь{" "}
              <code className="prose-code">role="alert"</code> ашигладаг тул screen reader тэр даруй
              уншина; бусад нь <code className="prose-code">role="status"</code> ашиглаж ээлжээ
              хүлээнэ.
            </>
          }
        >
          Each color brings its own icon. <code className="prose-code">warning</code> and{" "}
          <code className="prose-code">danger</code> use{" "}
          <code className="prose-code">role="alert"</code> so screen readers announce them at once;
          the others use <code className="prose-code">role="status"</code> and wait their turn.
        </Tx>
      </p>
      <Example
        className="flex flex-col gap-3"
        code={`<Alert color="default" title="Default" />
<Alert color="primary" title="Primary" />
<Alert color="secondary" title="Secondary" />
<Alert color="success" title="Success" />
<Alert color="warning" title="Warning" />
<Alert color="danger" title="Danger" />`}
      >
        {colors.map((c) => (
          <Alert key={c} color={c} title={<span className="capitalize">{c}</span>} />
        ))}
      </Example>
    </Section>

    <Section title="Variants">
      <Example
        className="flex flex-col gap-3"
        code={`<Alert variant="flat" color="warning" title="Flat" />
<Alert variant="solid" color="warning" title="Solid" />
<Alert variant="outlined" color="warning" title="Outlined" />`}
      >
        <Alert variant="flat" color="warning" title="Your trial ends in 3 days" />
        <Alert variant="solid" color="warning" title="Your trial ends in 3 days" />
        <Alert variant="outlined" color="warning" title="Your trial ends in 3 days" />
      </Example>
    </Section>

    <Section title="With action">
      <Example
        code={`<Alert
  color="danger"
  title="Payment failed"
  description="We couldn't charge the card ending in 4242."
  action={<Button size="sm" color="danger" variant="flat">Update card</Button>}
/>`}
      >
        <Alert
          color="danger"
          title="Payment failed"
          description="We couldn't charge the card ending in 4242."
          action={
            <Button size="sm" color="danger" variant="flat">
              Update card
            </Button>
          }
        />
      </Example>
    </Section>

    <Section title="Closable">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code className="prose-code">closable</code>-тай үед alert өөрөө нуугдана. Хаасныг
              санах гэх мэтээр өөрөө удирдах бол <code className="prose-code">visible</code> болон{" "}
              <code className="prose-code">onClose</code> дамжуулна.
            </>
          }
        >
          With <code className="prose-code">closable</code> the alert hides itself. Pass{" "}
          <code className="prose-code">visible</code> and{" "}
          <code className="prose-code">onClose</code> to control it yourself, for example to
          remember that it was dismissed.
        </Tx>
      </p>
      <Example
        code={`const [visible, setVisible] = useState(true);

<Alert
  color="success"
  title="Changes saved"
  description="Your profile is now visible to your team."
  closable
  visible={visible}
  onClose={() => setVisible(false)}
/>`}
      >
        <Closable />
      </Example>
    </Section>

    <Section title="Without icon">
      <Example code={`<Alert hideIcon title="Tip" description="Press / to search the docs." />`}>
        <Alert hideIcon title="Tip" description="Press / to search the docs." />
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable
        of="Alert"
        props={[
          { name: "color", type: "", description: "Meaning of the alert, and its icon." },
          { name: "variant", type: "", description: "Visual weight." },
          { name: "radius", type: "", description: "Corner rounding." },
        ]}
      />
    </Section>
  </div>
);

export default AlertDocs;
