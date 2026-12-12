import {
  Alert,
  AvatarGroup,
  Avatar,
  BarList,
  Button,
  Card,
  DateRangePicker,
  DonutChart,
  Progress,
  SegmentedControl,
  Skeleton,
  StatCard,
  Steps,
  Tabs,
  Tab,
  rangePresets,
  type DateRange,
} from "sabled";
import { useEffect, useState } from "react";

const STATS = [
  { label: "Active users", value: "1,284", delta: 12, trend: [8, 9, 9, 11, 10, 12, 14, 13, 15] },
  {
    label: "Monthly revenue",
    value: "$48.2k",
    delta: 4.1,
    trend: [30, 34, 33, 38, 41, 40, 44, 46, 48],
  },
  {
    label: "Open tickets",
    value: "37",
    delta: -8,
    invert: true,
    trend: [52, 49, 47, 45, 44, 41, 40, 38, 37],
  },
  {
    label: "Error rate",
    value: "0.4%",
    delta: 0.1,
    invert: true,
    trend: [3, 4, 3, 5, 4, 4, 5, 4, 4],
  },
];

const PAGES = [
  { name: "/pricing", value: 4210 },
  { name: "/docs/getting-started", value: 3120 },
  { name: "/", value: 2875 },
  { name: "/blog/launch", value: 1490 },
  { name: "/changelog", value: 860 },
];
const SOURCES = [
  { name: "Search", value: 48 },
  { name: "Direct", value: 27 },
  { name: "Social", value: 15 },
  { name: "Referral", value: 10 },
];

export default function Overview({ onOpenUsers }: { onOpenUsers: () => void }) {
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<DateRange | null>(() => {
    const end = new Date();
    return { start: new Date(end.getFullYear(), end.getMonth(), end.getDate() - 29), end };
  });
  const [chart, setChart] = useState<"donut" | "pie" | "semi">("donut");
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="text-sm text-zinc-500">How the workspace is doing</p>
        </div>
        <DateRangePicker
          aria-label="Period"
          value={range}
          onValueChange={setRange}
          presets={[
            rangePresets.lastDays(7),
            rangePresets.lastDays(30),
            rangePresets.thisMonth(),
            rangePresets.lastMonth(),
          ]}
          className="w-72"
        />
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
          <StatCard
            key={s.label}
            label={s.label}
            value={s.value}
            delta={s.delta}
            invertDelta={s.invert}
            deltaLabel="vs last period"
            trend={s.trend}
          />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card variant="outlined" title="Top pages" className="lg:col-span-3">
          <BarList data={PAGES} format={(v) => v.toLocaleString()} showPercent />
        </Card>
        <Card
          variant="outlined"
          title="Traffic sources"
          className="lg:col-span-2"
          extra={
            <SegmentedControl
              size="sm"
              aria-label="Chart style"
              value={chart}
              onValueChange={(v) => setChart(v as typeof chart)}
              options={[
                { value: "donut", label: "Donut" },
                { value: "pie", label: "Pie" },
                { value: "semi", label: "Semi" },
              ]}
            />
          }
        >
          <DonutChart
            aria-label="Traffic sources"
            data={SOURCES}
            variant={chart}
            label="12.4k"
            sublabel="visits"
            format={(v) => `${v}%`}
            legend="bottom"
          />
        </Card>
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
