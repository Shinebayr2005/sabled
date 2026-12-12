import { Card, Watermark } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const WatermarkDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example
        playground="Watermark"
        className="w-full"
        code={`<Watermark content="Confidential">…</Watermark>`}
      >
        {(previewProps) => (
          <>
            <Watermark content="Confidential" className="w-full" {...previewProps}>
              <Card className="p-6">
                <h3 className="mb-2 text-lg font-semibold">Q4 board report</h3>
                <p className="text-sm text-ink-muted">
                  Revenue grew 18% quarter over quarter. Churn fell to 2.1%. Hiring stays on plan
                  for the platform and design teams. Next steps are in the appendix.
                </p>
              </Card>
            </Watermark>
          </>
        )}
      </Example>
    </Section>
    <Section title="Several lines, custom angle and gap">
      <Example
        className="w-full"
        code={`<Watermark content={["Ana Bat", "9 Dec 2026"]} rotate={-30} gap={[60, 60]} />`}
      >
        <Watermark
          content={["Ana Bat", "9 Dec 2026"]}
          rotate={-30}
          gap={[60, 60]}
          fontSize={12}
          className="w-full"
        >
          <div className="h-56 rounded-xl border border-line" />
        </Watermark>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Watermark" />
    </Section>
  </div>
);

export default WatermarkDocs;
