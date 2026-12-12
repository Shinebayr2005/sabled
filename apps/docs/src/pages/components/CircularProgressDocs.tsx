import { useEffect, useState } from "react";
import { CircularProgress, RingProgress } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const CircularProgressDocs = () => {
  const [v, setV] = useState(10);
  useEffect(() => {
    const t = setInterval(() => setV((x) => (x >= 100 ? 0 : x + 10)), 900);
    return () => clearInterval(t);
  }, []);
  return (
    <div>
      <Section title="Basic Usage">
        <Example
          playground="CircularProgress"
          code={`<CircularProgress value={progress} showValue label="Uploading" />`}
        >
          {(previewProps) => (
            <>
              <div className="grid grid-cols-2 items-center justify-items-center gap-6 @[23rem]/example:grid-cols-4">
                <CircularProgress value={v} showValue label="Uploading" {...previewProps} />
                <CircularProgress
                  value={72}
                  size={80}
                  color="success"
                  showValue
                  aria-label="Score"
                />
                <CircularProgress value={92} size={40} color="danger" aria-label="Quota" />
                <CircularProgress indeterminate aria-label="Loading" />
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="RingProgress">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx mn={<>Хэсгүүдэд хуваагдсан цагираг; хэсэг бүр нийтийн хувь.</>}>
            A ring split into parts; each section is a percentage of the whole.
          </Tx>
        </p>
        <Example
          code={`<RingProgress label={<b>76%</b>} sections={[{ value: 40, color: "primary", label: "Apps" }, …]} />`}
        >
          <div className="flex items-center gap-6">
            <RingProgress
              aria-label="Disk usage"
              label={<span className="text-lg font-semibold">76%</span>}
              sections={[
                { value: 40, color: "primary", label: "Apps" },
                { value: 24, color: "secondary", label: "Photos" },
                { value: 12, color: "warning", label: "System" },
              ]}
            />
            <ul className="m-0 list-none space-y-1 p-0 text-sm">
              <li>
                <span className="me-2 inline-block size-2.5 rounded-full bg-primary" />
                Apps 40%
              </li>
              <li>
                <span className="me-2 inline-block size-2.5 rounded-full bg-secondary" />
                Photos 24%
              </li>
              <li>
                <span className="me-2 inline-block size-2.5 rounded-full bg-warning" />
                System 12%
              </li>
            </ul>
          </div>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="CircularProgress" />
        <PropTable of="RingProgress" />
      </Section>
    </div>
  );
};

export default CircularProgressDocs;
