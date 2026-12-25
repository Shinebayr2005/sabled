import type React from "react";
import { NumberFormatter } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-baseline justify-between gap-4 border-b border-line py-2 text-sm last:border-0">
    <code className="text-xs text-ink-muted">{label}</code>
    <span className="font-medium">{children}</span>
  </div>
);

const NumberFormatterDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Intl.NumberFormat-ийг компонент болгосон, баганууд тэгшрэхийн тулд тоонууд ижил
              өргөнтэй.
            </>
          }
        >
          Intl.NumberFormat as a component, with tabular figures so columns line up.
        </Tx>
      </p>
      <Example
        playground="NumberFormatter"
        className="w-full"
        code={`<NumberFormatter value={1234567.891} currency="MNT" locale="mn-MN" />`}
      >
        {(previewProps) => (
          <>
            <div className="w-full max-w-md">
              <Row label="value={1234567.891}">
                <NumberFormatter value={1234567.891} locale="en-US" {...previewProps} />
              </Row>
              <Row label='currency="USD"'>
                <NumberFormatter value={1299.5} currency="USD" locale="en-US" />
              </Row>
              <Row label='currency="MNT" locale="mn-MN"'>
                <NumberFormatter value={1250000} currency="MNT" locale="mn-MN" />
              </Row>
              <Row label='currency="MNT" notation="compact" locale="mn"'>
                <NumberFormatter value={2450000} currency="MNT" notation="compact" locale="mn" />
              </Row>
              <Row label='suffix="₮"'>
                <NumberFormatter value={1250000} suffix="₮" locale="mn" />
              </Row>
              <Row label='notation="compact"'>
                <NumberFormatter value={2450000} notation="compact" locale="en-US" />
              </Row>
              <Row label="percent decimals={1}">
                <NumberFormatter value={0.1234} percent decimals={1} locale="en-US" />
              </Row>
              <Row label='signDisplay="exceptZero"'>
                <NumberFormatter
                  value={4.2}
                  signDisplay="exceptZero"
                  suffix=" pts"
                  locale="en-US"
                />
              </Row>
              <Row label="value={null}">
                <NumberFormatter value={null} />
              </Row>
            </div>
          </>
        )}
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="NumberFormatter" />
    </Section>
  </div>
);

export default NumberFormatterDocs;
