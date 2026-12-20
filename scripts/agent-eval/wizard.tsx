import { useState } from "react";
import { Button, Steps } from "sabled";

const items = [{ title: "Cart" }, { title: "Shipping" }, { title: "Payment" }];

export default function Checkout() {
  const [step, setStep] = useState(0);
  return (
    <>
      <Steps aria-label="Checkout" items={items} current={step} />
      <p>Step {step + 1} of 3</p>
      <Button disabled={step === 0} onClick={() => setStep(step - 1)}>
        Back
      </Button>
      <Button disabled={step === items.length - 1} onClick={() => setStep(step + 1)}>
        Next
      </Button>
    </>
  );
}
