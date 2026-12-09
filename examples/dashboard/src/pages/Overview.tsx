import {
  Alert,
  AvatarGroup,
  Avatar,
  Button,
  Card,
  Progress,
  Skeleton,
  Steps,
  Tabs,
  Tab,
} from "sabled";
import { useEffect, useState } from "react";

const STATS = [
  { label: "Active users", value: "1,284", delta: "+12%" },
  { label: "Monthly revenue", value: "$48.2k", delta: "+4.1%" },
  { label: "Open tickets", value: "37", delta: "−8" },
  { label: "Uptime", value: "99.98%", delta: "30 days" },
];

export default function Overview({ onOpenUsers }: { onOpenUsers: () => void }) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-sm text-zinc-500">What happened in the last 30 days</p>
      </div>

      <Alert
        color="warning"
        variant="flat"
        title="Your trial ends in 5 days"
        description="Add a payment method to keep your workspace."
        closable
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((s) => (
          <Card key={s.label} variant="outlined" loading={loading}>
            <p className="text-sm text-zinc-500">{s.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{s.value}</p>
            <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">{s.delta}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card variant="outlined" title="Storage" className="lg:col-span-1">
          <div className="flex flex-col gap-4">
            <Progress label="Files" value={72} showValueLabel color="primary" />
            <Progress label="Backups" value={41} showValueLabel color="success" />
            <Progress label="Logs" value={93} showValueLabel color="danger" />
          </div>
        </Card>

        <Card variant="outlined" title="Onboarding" className="lg:col-span-2">
          <Steps
            current={2}
            items={[
              { title: "Create workspace", description: "Done" },
              { title: "Invite team", description: "12 of 20" },
              { title: "Connect billing" },
              { title: "Go live" },
            ]}
          />
          <div className="mt-6 flex items-center justify-between">
            <AvatarGroup max={4}>
              {[
                "Ada Lovelace",
                "Alan Turing",
                "Grace Hopper",
                "Linus Torvalds",
                "Ken Thompson",
                "Radia Perlman",
              ].map((n) => (
                <Avatar key={n} name={n} size="sm" />
              ))}
            </AvatarGroup>
            <Button size="sm" variant="flat" color="primary" onClick={onOpenUsers}>
              Manage users
            </Button>
          </div>
        </Card>
      </div>

      <Card variant="outlined">
        <Tabs aria-label="Activity" variant="underlined">
          <Tab id="all" title="All activity">
            <ActivityList loading={loading} />
          </Tab>
          <Tab id="security" title="Security">
            <p className="py-6 text-sm text-zinc-500">No security events this month.</p>
          </Tab>
          <Tab id="billing" title="Billing">
            <p className="py-6 text-sm text-zinc-500">Invoice #1042 paid on Dec 1.</p>
          </Tab>
        </Tabs>
      </Card>
    </div>
  );
}

const ACTIVITY = [
  ["Grace Hopper", "invited 3 people to Design"],
  ["Alan Turing", "changed Ken Thompson's role to Editor"],
  ["Ada Lovelace", "connected the billing account"],
  ["Linus Torvalds", "deleted the staging workspace"],
];

function ActivityList({ loading }: { loading: boolean }) {
  return (
    <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
      {ACTIVITY.map(([who, what], i) => (
        <li key={i} className="flex items-center gap-3 py-3">
          {loading ? (
            <>
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="h-4 w-64 rounded" />
            </>
          ) : (
            <>
              <Avatar name={who} size="sm" />
              <p className="text-sm">
                <span className="font-medium">{who}</span> {what}
              </p>
              <span className="ml-auto text-xs text-zinc-500">{i + 1}h ago</span>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
