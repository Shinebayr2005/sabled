import { Link, NumberFormatter, StatCard } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const StatCardDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              KPI хавтан. Өөрчлөлт өсөх, буурахыг screen reader-т үгээр хэлж, буурах нь сайн тоонд{" "}
              <code>invertDelta</code> өнгийг эсрэгээр нь болгоно.
            </>
          }
        >
          A KPI tile. The delta says up or down in words for screen readers, and{" "}
          <code>invertDelta</code> flips the colour for numbers where down is good.
        </Tx>
      </p>
      <Example
        playground="StatCard"
        className="w-full"
        code={`<StatCard label="Revenue" value={<NumberFormatter value={48210} currency="USD" />} delta={12.4} deltaLabel="vs last month" trend={weekly} />`}
      >
        {(previewProps) => (
          <>
            <div className="grid w-full gap-4 sm:grid-cols-3">
              <StatCard
                label="Revenue"
                value={<NumberFormatter value={48210} currency="USD" locale="en-US" decimals={0} />}
                delta={12.4}
                deltaLabel="vs last month"
                trend={[30, 32, 31, 36, 38, 37, 42, 45, 48]}
                {...previewProps}
              />
              <StatCard label="Active users" value="2,318" delta={0} deltaLabel="no change" />
              <StatCard
                label="Error rate"
                value="0.42%"
                delta={-18}
                invertDelta
                deltaLabel="this week"
                trend={[9, 8, 8, 7, 6, 6, 5, 5, 4]}
                footer={
                  <Link href="#stat-card" size="sm">
                    View incidents
                  </Link>
                }
              />
            </div>
          </>
        )}
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="StatCard" />
    </Section>
  </div>
);

export default StatCardDocs;
