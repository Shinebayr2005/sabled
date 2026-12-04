// A Server Component that renders sabled components directly: they carry
// "use client", so Next.js treats them as client components.
import { Badge, Button, Card, Progress } from "sabled";
import Interactive from "./Interactive";

export default function Page() {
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
      <Interactive />
    </main>
  );
}
