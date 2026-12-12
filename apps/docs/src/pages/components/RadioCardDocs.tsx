import { RadioCard, RadioGroup } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const RadioCardDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>Доор нь жинхэнэ radio: сум товч сонголтыг шилжүүлж, утга маягттай хамт илгээгдэнэ.</>
          }
        >
          Real radios underneath: arrow keys move the choice, and the value posts with a form.
        </Tx>
      </p>
      <Example
        playground="RadioCard"
        className="w-full max-w-md"
        code={`<RadioGroup label="Plan" defaultValue="pro" name="plan">
  <RadioCard value="hobby" title="Hobby" description="For side projects" addon="Free" />
  <RadioCard value="pro" title="Pro" description="For growing teams" addon="$20/mo" />
  <RadioCard value="team" title="Enterprise" description="SSO and audit logs" addon="Custom" />
</RadioGroup>`}
      >
        {(previewProps) => (
          <>
            <RadioGroup label="Plan" defaultValue="pro" name="plan">
              <RadioCard
                value="hobby"
                title="Hobby"
                description="For side projects"
                addon="Free"
                {...previewProps}
              />
              <RadioCard value="pro" title="Pro" description="For growing teams" addon="$20/mo" />
              <RadioCard
                value="team"
                title="Enterprise"
                description="SSO and audit logs"
                addon="Custom"
              />
            </RadioGroup>
          </>
        )}
      </Example>
    </Section>
    <Section title="Side by side">
      <Example
        className="w-full"
        code={`<RadioGroup label="Delivery" orientation="horizontal" defaultValue="std">
  <RadioCard value="std" title="Standard" description="4–6 days" indicator="start" />
  <RadioCard value="exp" title="Express" description="1–2 days" indicator="start" />
</RadioGroup>`}
      >
        <RadioGroup label="Delivery" orientation="horizontal" defaultValue="std" color="success">
          <RadioCard
            className="flex-1"
            value="std"
            title="Standard"
            description="4–6 days"
            indicator="start"
          />
          <RadioCard
            className="flex-1"
            value="exp"
            title="Express"
            description="1–2 days"
            indicator="start"
          />
        </RadioGroup>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="RadioCard" />
    </Section>
  </div>
);

export default RadioCardDocs;
