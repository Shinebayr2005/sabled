import { useState } from "react";
import { Input, Result, Stepper } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const Demo = ({ vertical }: { vertical?: boolean }) => {
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const bad = !/^\S+@\S+\.\S+$/.test(email);
  return (
    <Stepper
      className="w-full"
      orientation={vertical ? "vertical" : "horizontal"}
      validate={(i) => {
        if (i !== 0) return true;
        setTried(true);
        return !bad;
      }}
      onFinish={() => new Promise((r) => setTimeout(r, 600))}
      completed={
        <Result status="success" title="Account created" description="Check your inbox." />
      }
      steps={[
        {
          title: "Account",
          description: "Email",
          content: (
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              invalid={tried && bad}
              errorMessage="Enter a valid email"
            />
          ),
        },
        { title: "Profile", description: "Your name", content: <Input label="Full name" /> },
        {
          title: "Review",
          description: "Confirm",
          content: <p className="m-0 text-sm">Signing up as {email || "…"}.</p>,
        },
      ]}
    />
  );
};

const StepperDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Steps дээр суурилсан wizard: нэг удаад нэг самбар, Back ба Next, мөн алхам хүчинтэй
              болтол түүн дээр байлгах <code>validate</code> (sync эсвэл async). Focus шинэ самбар
              руу шилжиж, дууссан алхмууд руу буцаж болно.
            </>
          }
        >
          A wizard built on Steps: one panel at a time, Back and Next, and <code>validate</code>{" "}
          (sync or async) to stay on a step until it is valid. Focus moves to the new panel and
          finished steps can be revisited.
        </Tx>
      </p>
      <Example
        playground="Stepper"
        className="w-full"
        code={`<Stepper
  steps={[{ title: "Account", content: <EmailField /> }, ...]}
  validate={(step) => step !== 0 || isEmail(email)}
  onFinish={createAccount}
  completed={<Result status="success" title="Account created" />}
/>`}
      >
        <Demo />
      </Example>
    </Section>
    <Section title="Vertical">
      <Example className="w-full" code={`<Stepper orientation="vertical" steps={steps} />`}>
        <Demo vertical />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Stepper" />
    </Section>
  </div>
);

export default StepperDocs;
