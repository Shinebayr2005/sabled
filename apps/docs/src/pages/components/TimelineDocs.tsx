import { Timeline } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const order = [
  { title: "Order placed", time: "9 Dec, 09:12", children: "Payment confirmed by Visa." },
  { title: "Packed", time: "9 Dec, 13:40", color: "secondary" as const },
  {
    title: "Shipped",
    time: "10 Dec, 08:05",
    color: "success" as const,
    children: "Tracking number MN1234567.",
  },
  { title: "Out for delivery", pending: true, color: "warning" as const },
];

const TimelineDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example
        playground="Timeline"
        code={`<Timeline items={[{ title: "Order placed", time: "9 Dec, 09:12" }, …]} />`}
      >
        {(previewProps) => (
          <>
            <Timeline items={order} className="w-full max-w-80" {...previewProps} />
          </>
        )}
      </Example>
    </Section>
    <Section title="Alternate sides">
      <Example className="w-full" code={`<Timeline mode="alternate" items={items} />`}>
        <Timeline mode="alternate" items={order} className="w-full max-w-lg" />
      </Example>
    </Section>
    <Section title="Icons, dashed, newest first">
      <Example
        code={`<Timeline dashed reverse items={[{ title: "v1.0", icon: <StarIcon /> }, …]} />`}
      >
        <Timeline
          dashed
          reverse
          className="w-full max-w-full max-w-80"
          items={[
            { title: "v0.4", time: "March", color: "default" },
            { title: "v0.6", time: "September" },
            {
              title: "v1.0",
              time: "December",
              color: "warning",
              icon: (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
                </svg>
              ),
            },
          ]}
        />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Timeline" />
    </Section>
  </div>
);

export default TimelineDocs;
