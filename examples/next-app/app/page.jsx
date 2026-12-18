// A Server Component that renders sabled components directly: they carry
// "use client", so Next.js treats them as client components.
import {
  Badge,
  Button,
  Card,
  Countdown,
  Progress,
  RadarChart,
  RelativeTime,
  Tooltip,
} from "sabled";
import Interactive from "./Interactive";

export default function Page() {
  // Times computed on the server: the browser hydrates them a moment later.
  const now = Date.now();
  return (
    <main style={{ padding: 24, display: "grid", gap: 16, maxWidth: 480 }}>
      <Card>
        <h1 style={{ margin: 0 }}>Server-rendered page</h1>
        <p>These components were rendered on the server.</p>
      </Card>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <Button color="primary">Primary</Button>
        <Badge content="3" color="danger">
          <Button variant="flat">Inbox</Button>
        </Badge>
      </div>
      <Progress value={60} label="Upload" showValueLabel />
      {/* Each of these once failed to hydrate: an open portal, chart points and live times. */}
      <Tooltip content="Rendered after hydration" defaultOpen>
        <Button variant="bordered">Tooltip</Button>
      </Tooltip>
      <RadarChart
        aria-label="Team metrics"
        labels={["Speed", "Quality", "Support", "Delivery", "Stability"]}
        series={[{ name: "Team A", values: [92, 82, 60, 90, 78] }]}
        max={100}
      />
      <p>
        Deployed <RelativeTime date={new Date(now - 3_600_000)} />
      </p>
      <Countdown label="Ends in" target={new Date(now + 3_600_000)} />
      <Interactive />
    </main>
  );
}
