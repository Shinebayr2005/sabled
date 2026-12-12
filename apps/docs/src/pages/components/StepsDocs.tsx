import { useState } from "react";
import { Button, Steps } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

const checkout = [
  { title: "Cart", description: "3 items" },
  { title: "Shipping", description: "Address and delivery" },
  { title: "Payment", description: "Card or bank" },
  { title: "Review" },
];

const Wizard = () => {
  const [step, setStep] = useState(1);
  return (
    <div className="flex w-full flex-col gap-6">
      <Steps items={checkout} current={step} onChange={setStep} aria-label="Checkout" />
      <div className="flex gap-2">
        <Button variant="flat" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        <Button
          color="primary"
          disabled={step === checkout.length}
          onClick={() => setStep(step + 1)}
        >
          {step >= checkout.length - 1 ? "Place order" : "Continue"}
        </Button>
      </div>
    </div>
  );
};

const StepsDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Steps"
        initial={{ orientation: "horizontal" }}
        component={Steps as never}
        include={["orientation", "size", "status"]}
        fixedProps={{ items: checkout, current: 1, "aria-label": "Checkout" }}
        fixedCode={["items={items}", "current={1}"]}
        frame={(n) => <div className="w-full">{n}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        code={`<Steps
  current={1}
  items={[
    { title: "Cart", description: "3 items" },
    { title: "Shipping", description: "Address and delivery" },
    { title: "Payment", description: "Card or bank" },
    { title: "Review" },
  ]}
/>`}
      >
        <Steps items={checkout} current={1} aria-label="Checkout" />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Чиглэл заагаагүй үед нарийн зайд босоо байрлана. orientation="horizontal" өгвөл хэвтээ
              хэвээр байна.
            </>
          }
        >
          Steps stack in narrow containers by default. Set <code>orientation="horizontal"</code> to
          keep a row.
        </Tx>
      </p>
    </Section>

    <Section title="Navigable">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>onChange</code>-тэй үед алхам бүр товч болж, хүмүүс хийсэн алхам руугаа буцаж
              болно. Одоохондоо хүрэх боломжгүй алхмуудыг <code>disabled</code>-ээр тэмдэглэ.
            </>
          }
        >
          With <code>onChange</code> each step becomes a button, so people can go back to a step
          they've done. Mark steps that can't be reached yet with <code>disabled</code>.
        </Tx>
      </p>
      <Example
        code={`const [step, setStep] = useState(1);

<Steps items={checkout} current={step} onChange={setStep} aria-label="Checkout" />
<Button onClick={() => setStep(step - 1)}>Back</Button>
<Button color="primary" onClick={() => setStep(step + 1)}>Continue</Button>`}
      >
        <Wizard />
      </Example>
    </Section>

    <Section title="Status and orientation">
      <Example
        className="grid gap-10 sm:grid-cols-2"
        code={`<Steps orientation="vertical" current={2} status="error" items={…} />
<Steps orientation="vertical" size="sm" current={3} status="finish" items={…} />`}
      >
        <Steps
          orientation="vertical"
          current={2}
          status="error"
          aria-label="Deploy"
          items={[
            { title: "Build", description: "1m 12s" },
            { title: "Test", description: "248 passed" },
            { title: "Deploy", description: "Health check failed" },
            { title: "Verify" },
          ]}
        />
        <Steps
          orientation="vertical"
          size="sm"
          current={3}
          status="finish"
          aria-label="Onboarding"
          items={[
            { title: "Create account" },
            { title: "Invite team" },
            { title: "Connect repository" },
            { title: "First deploy" },
          ]}
        />
      </Example>
    </Section>

    <Section title="Accessibility">
      <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-ink-muted">
        <li>
          <Tx
            mn={
              <>
                <code>nav</code> доторх эрэмбэлсэн жагсаалт (<code>aria-label</code>-аар нэрлэгдэнэ,
                анхдагч "Progress").
              </>
            }
          >
            An ordered list inside a <code>nav</code> (named with <code>aria-label</code>,
            "Progress" by default).
          </Tx>
        </li>
        <li>
          <Tx
            mn={
              <>
                Одоогийн алхам <code>aria-current="step"</code>-тэй бөгөөд гарчиг бүр screen
                reader-т зориулж төлөвөөр төгсөнө ("Shipping, current").
              </>
            }
          >
            The current step has <code>aria-current="step"</code>, and every title ends with its
            status for screen readers ("Shipping, current").
          </Tx>
        </li>
      </ul>
    </Section>

    <Section title="API Reference">
      <PropTable of="Steps" />
    </Section>
  </div>
);

export default StepsDocs;
