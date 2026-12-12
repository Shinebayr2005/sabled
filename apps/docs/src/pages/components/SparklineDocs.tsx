import { Sparkline } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const SparklineDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Хүснэгт, текстэд тохирсон хэмжээтэй тэнхлэггүй хандлага. Screen reader хүрээг сонсоно;
              цэг дээрх утгыг hover-оор харна.
            </>
          }
        >
          A trend without axes, sized for tables and text. Screen readers hear the range; hover for
          the value at a point.
        </Tx>
      </p>
      <Example
        playground="Sparkline"
        className="w-full"
        code={`<Sparkline data={weekly} aria-label="Signups, last 12 weeks" />`}
      >
        {(previewProps) => (
          <>
            <table className="w-full max-w-md text-sm">
              <tbody>
                {[
                  ["Signups", [12, 18, 15, 22, 28, 25, 31, 36, 33, 40, 44, 52], 1, "+18%"],
                  ["Churn", [9, 8, 9, 7, 7, 6, 6, 5, 6, 5, 4, 4], 3, "−4%"],
                  [
                    "Latency",
                    [120, 118, 140, 180, 160, 150, 210, 190, 170, 160, 155, 150],
                    2,
                    "150 ms",
                  ],
                ].map(([n, d, c, v]) => (
                  <tr key={n as string} className="border-b border-line last:border-0">
                    <td className="py-2 font-medium">{n as string}</td>
                    <td className="py-2">
                      <Sparkline
                        data={d as number[]}
                        color={c as number}
                        aria-label={`${n}, last 12 weeks`}
                        {...previewProps}
                      />
                    </td>
                    <td className="py-2 text-end tabular-nums">{v as string}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </Example>
    </Section>
    <Section title="Variants">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              <code>variant</code> area, line, bar-ийн аль нэгийг сонгоно;{" "}
              <code>curve="smooth"</code> цэгүүдийг хэтрүүлэлгүйгээр нугалж дайрна. Mount үед
              шугамууд өөрсдөө зурагдана.
            </>
          }
        >
          <code>variant</code> picks area, line or bar; <code>curve="smooth"</code> bends through
          the points without overshooting them. Lines draw themselves in on mount.
        </Tx>
      </p>
      <Example
        code={`<Sparkline variant="area" curve="smooth" aria-label="Signups" data={d} />
<Sparkline variant="line" color={2} aria-label="Latency" data={d} />
<Sparkline variant="bar" color={3} aria-label="Orders" data={d} />`}
      >
        <div className="flex flex-wrap items-center gap-8">
          <Sparkline
            variant="area"
            curve="smooth"
            width={140}
            height={40}
            aria-label="Signups"
            data={[4, 6, 5, 9, 7, 11, 10, 14, 13, 17]}
          />
          <Sparkline
            variant="line"
            color={2}
            width={140}
            height={40}
            aria-label="Latency"
            data={[30, 28, 35, 31, 29, 40, 33, 27, 26, 24]}
          />
          <Sparkline
            variant="bar"
            color={3}
            width={140}
            height={40}
            aria-label="Orders"
            data={[3, 5, 4, 8, 6, 9, 7, 10, 8, 12]}
          />
        </div>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Sparkline" />
    </Section>
  </div>
);

export default SparklineDocs;
