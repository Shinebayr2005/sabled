import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  DateRangePicker,
  DonutChart,
  LineChart,
  NumberFormatter,
  RelativeTime,
  Result,
  Skeleton,
  StatCard,
  Table,
  rangePresets,
  type DateRange,
} from "sabled";
import { STATUS, api, day, statuses, toDate, type Order } from "../api";
import Money from "../Money";
import StatusChip from "../StatusChip";

const back = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - days);
const colors = {
  new: "var(--color-primary)",
  paid: "var(--color-warning)",
  shipping: "var(--color-secondary)",
  done: "var(--color-success)",
  cancelled: "var(--color-danger)",
};

export default function Overview({ onOpenOrders }: { onOpenOrders: () => void }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [range, setRange] = useState<DateRange>(() => ({
    start: back(new Date(), 13),
    end: back(new Date(), 0),
  }));
  const load = () => {
    setFailed(false);
    api.allOrders().then(setOrders, () => setFailed(true));
  };
  useEffect(load, []);

  const view = useMemo(() => {
    const days: string[] = [];
    for (let d = range.start; d <= range.end; d = back(d, -1)) days.push(day(d));
    const inside = (orders ?? []).filter(
      (o) => o.date >= days[0] && o.date <= days[days.length - 1],
    );
    const kept = inside.filter((o) => o.status !== "cancelled");
    const perDay = days.map((d) =>
      kept.filter((o) => o.date === d).reduce((sum, o) => sum + o.total, 0),
    );
    return { days, inside, kept, perDay, sum: perDay.reduce((a, b) => a + b, 0) };
  }, [orders, range]);

  if (failed)
    return (
      <Result
        status="error"
        title="Мэдээлэл ачаалсангүй"
        extra={<Button onClick={load}>Дахин оролдох</Button>}
      />
    );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Самбар</h1>
        <DateRangePicker
          aria-label="Хугацаа"
          locale="mn"
          format="YYYY.MM.DD"
          className="w-full sm:w-72"
          clearable={false}
          value={range}
          onValueChange={(r) => r && setRange(r)}
          maxValue={new Date()}
          presets={[
            rangePresets.lastDays(7, "Сүүлийн 7 хоног"),
            rangePresets.lastDays(30, "Сүүлийн 30 хоног"),
            rangePresets.thisMonth("Энэ сар"),
            rangePresets.lastMonth("Өнгөрсөн сар"),
          ]}
        />
      </div>
      <Skeleton loaded={!!orders} radius="lg">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Борлуулалт"
            value={
              <NumberFormatter value={view.sum} currency="MNT" locale="mn" notation="compact" />
            }
            trend={view.perDay}
          />
          <StatCard label="Захиалга" value={view.inside.length} />
          <StatCard
            label="Дундаж дүн"
            value={<Money value={view.kept.length ? view.sum / view.kept.length : null} />}
          />
        </div>
      </Skeleton>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Өдрийн борлуулалт" className="min-w-0 lg:col-span-2" variant="outlined">
          <LineChart
            aria-label="Өдрийн борлуулалт"
            loading={!orders}
            labels={view.days.map((d) => d.slice(5))}
            series={[{ name: "Борлуулалт", values: view.perDay }]}
            format={(v) => `${(v / 1e6).toLocaleString("mn", { maximumFractionDigits: 1 })} сая ₮`}
          />
        </Card>
        <Card title="Төлөв" variant="outlined">
          <DonutChart
            aria-label="Захиалгын төлөв"
            legend="bottom"
            sublabel="Нийт"
            data={statuses.map((s) => ({
              name: STATUS[s].label,
              value: view.inside.filter((o) => o.status === s).length,
              color: colors[s],
            }))}
          />
        </Card>
      </div>
      <Card
        title="Сүүлийн захиалга"
        variant="outlined"
        extra={
          <Button size="sm" variant="ghost" onClick={onOpenOrders}>
            Бүгд
          </Button>
        }
      >
        <Table
          aria-label="Сүүлийн захиалга"
          removeWrapper
          compact
          loading={!orders}
          rowKey="id"
          data={(orders ?? []).slice(0, 5)}
          columns={[
            { key: "id", title: "Дугаар", dataIndex: "id" },
            { key: "customer", title: "Харилцагч", dataIndex: "customer" },
            { key: "status", title: "Төлөв", render: (o) => <StatusChip status={o.status} /> },
            {
              key: "date",
              title: "Огноо",
              render: (o) => <RelativeTime date={toDate(o.date)} locale="mn" />,
            },
            {
              key: "total",
              title: "Дүн",
              align: "end",
              render: (o) => <Money value={o.total} />,
            },
          ]}
        />
      </Card>
    </div>
  );
}
