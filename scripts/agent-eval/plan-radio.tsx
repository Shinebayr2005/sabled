import { useState } from "react";
import { Button, RadioGroup } from "sabled";

type Plan = "free" | "pro" | "team";
const plans: { value: Plan; label: string }[] = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
];
const isPlan = (value: string): value is Plan => plans.some((p) => p.value === value);

export default function PlanPicker({ choose }: { choose: (plan: Plan) => void }) {
  const [plan, setPlan] = useState<Plan>("free");
  return (
    <>
      <RadioGroup
        label="Plan"
        options={plans}
        value={plan}
        onValueChange={(value) => {
          if (isPlan(value)) setPlan(value);
        }}
      />
      <Button onClick={() => choose(plan)}>Continue</Button>
    </>
  );
}
