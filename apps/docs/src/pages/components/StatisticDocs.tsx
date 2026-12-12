import { useState } from "react";
import { Button, Card, Countdown, Statistic } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const StatisticDocs = () => {
  const [target, setTarget] = useState(() => Date.now() + 1000 * 60 * 60 * 26);
  return (
    <div>
      <Section title="Basic Usage">
        <Example
          playground="Statistic"
          className="w-full"
          code={`<Statistic label="Revenue" value={48250} prefix="$" trend={12.5} trendLabel="vs last month" animate />
<Statistic label="Active users" value={2310} trend={-4} trendLabel="vs last week" />
<Statistic label="Error rate" value={0.42} suffix="%" precision={2} trend={-18} invertTrend />`}
        >
          {(previewProps) => (
            <>
              <div className="grid w-full gap-4 sm:grid-cols-3">
                <Card className="p-5">
                  <Statistic
                    label="Revenue"
                    value={48250}
                    prefix="$"
                    trend={12.5}
                    trendLabel="vs last month"
                    animate
                    {...previewProps}
                  />
                </Card>
                <Card className="p-5">
                  <Statistic
                    label="Active users"
                    value={2310}
                    trend={-4}
                    trendLabel="vs last week"
                  />
                </Card>
                <Card className="p-5">
                  <Statistic
                    label="Error rate"
                    value={0.42}
                    suffix="%"
                    precision={2}
                    trend={-18}
                    invertTrend
                  />
                </Card>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="Formatting">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx mn={<>Intl.NumberFormat-ийн дурын тохиргоо: валют, авсаархан, нэгж.</>}>
            Any Intl.NumberFormat option: currency, compact, units.
          </Tx>
        </p>
        <Example
          code={`<Statistic label="ARR" value={1250000} formatOptions={{ notation: "compact", style: "currency", currency: "USD" }} />`}
        >
          <div className="flex flex-wrap gap-10">
            <Statistic
              label="ARR"
              value={1250000}
              formatOptions={{ notation: "compact", style: "currency", currency: "USD" }}
            />
            <Statistic
              label="Downloads"
              value={12_400_000}
              formatOptions={{ notation: "compact" }}
              size="lg"
            />
            <Statistic label="Loading" value={0} loading />
          </div>
        </Example>
      </Section>
      <Section title="Countdown">
        <Example
          code={`<Countdown label="Sale ends in" target={Date.now() + 26 * 3600e3} format="D[d] HH:mm:ss" />`}
        >
          <div className="flex flex-wrap items-end gap-10">
            <Countdown label="Sale ends in" target={target} format="D d HH:mm:ss" />
            <Countdown
              label="Ten seconds"
              target={target - 1000 * 60 * 60 * 26 + 10000}
              format="ss.SSS"
              size="sm"
            />
            <Button
              size="sm"
              variant="flat"
              onClick={() => setTarget(Date.now() + 1000 * 60 * 60 * 26)}
            >
              Restart
            </Button>
          </div>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Statistic" />
        <PropTable of="Countdown" />
      </Section>
    </div>
  );
};

export default StatisticDocs;
