import { CheckboxCard, CheckboxGroup } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const CheckboxCardDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example
        playground="CheckboxCard"
        className="w-full max-w-md"
        code={`<CheckboxCard title="Email alerts" description="Get a message when a build fails." defaultChecked />`}
      >
        {(previewProps) => (
          <>
            <CheckboxCard
              title="Email alerts"
              description="Get a message when a build fails."
              defaultChecked
              {...previewProps}
            />
          </>
        )}
      </Example>
    </Section>
    <Section title="In a group">
      <Example
        className="w-full max-w-md"
        code={`<CheckboxGroup label="Add-ons" defaultValue={["backup"]}>
  <CheckboxCard value="backup" title="Daily backups" addon="$4/mo" />
  <CheckboxCard value="cdn" title="Global CDN" addon="$9/mo" />
  <CheckboxCard value="support" title="Priority support" addon="$29/mo" />
</CheckboxGroup>`}
      >
        <CheckboxGroup label="Add-ons" defaultValue={["backup"]}>
          <CheckboxCard
            value="backup"
            title="Daily backups"
            description="Kept for 30 days"
            addon="$4/mo"
            indicator="start"
          />
          <CheckboxCard
            value="cdn"
            title="Global CDN"
            description="Edge caching in 40 regions"
            addon="$9/mo"
            indicator="start"
          />
          <CheckboxCard
            value="support"
            title="Priority support"
            description="Reply within an hour"
            addon="$29/mo"
            indicator="start"
          />
        </CheckboxGroup>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="CheckboxCard" />
    </Section>
  </div>
);

export default CheckboxCardDocs;
