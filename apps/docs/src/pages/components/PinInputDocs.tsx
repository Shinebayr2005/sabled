import { useState } from "react";
import { PinInput } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const PinInputDocs = () => {
  const [done, setDone] = useState("");
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="PinInput"
          component={PinInput as never}
          include={["length", "type", "mask", "size", "variant", "invalid", "disabled"]}
          fixedProps={{ label: "Verification code" }}
          fixedCode={['label="Verification code"']}
        />
      </Section>
      <Section title="Completing">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Бүтэн кодыг дурын нүдэнд буулгах эсвэл утсанд SMS-ээс бөглүүлнэ. Бүх нүд бөглөгдөхөд{" "}
                <code>onComplete</code> нэг удаа ажиллана.
              </>
            }
          >
            Paste a whole code into any box, or let the phone fill it from an SMS.{" "}
            <code>onComplete</code> fires once every box is filled.
          </Tx>
        </p>
        <Example
          className="flex flex-col items-start gap-2"
          code={`<PinInput label="Code" groupSize={3} onComplete={verify} />`}
        >
          <PinInput label="Code" groupSize={3} onComplete={setDone} />
          <span className="text-sm text-ink-muted">Completed: {done || "–"}</span>
        </Example>
      </Section>
      <Section title="Error">
        <Example
          code={`<PinInput label="PIN" length={4} mask invalid errorMessage="Wrong PIN, 2 tries left" />`}
        >
          <PinInput
            label="PIN"
            length={4}
            mask
            invalid
            defaultValue="1234"
            errorMessage="Wrong PIN, 2 tries left"
          />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="PinInput" />
      </Section>
    </div>
  );
};

export default PinInputDocs;
