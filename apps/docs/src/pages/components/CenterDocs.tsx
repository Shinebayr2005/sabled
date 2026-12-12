import { Center, Spinner } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const CenterDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example
        playground="Center"
        className="w-full"
        code={`<Center className="h-40">
  <Spinner label="Loading" />
</Center>`}
      >
        {(previewProps) => (
          <>
            <Center
              className="h-40 w-full rounded-lg border border-dashed border-line"
              {...previewProps}
            >
              <Spinner label="Loading" />
            </Center>
          </>
        )}
      </Example>
    </Section>

    <Section title="Inline">
      <Example
        code={`<Center inline className="size-8 rounded-full bg-primary text-white">3</Center>`}
      >
        <p className="text-sm text-ink">
          Unread{" "}
          <Center inline className="size-6 rounded-full bg-accent text-xs font-semibold text-white">
            3
          </Center>
        </p>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Center" />
    </Section>
  </div>
);

export default CenterDocs;
