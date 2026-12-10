import { Sparkline } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const SparklineDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        A trend without axes, sized for tables and text. Screen readers hear the range; hover for
        the value at a point.
      </p>
      <Example
        className="w-full"
        code={`<Sparkline data={weekly} aria-label="Signups, last 12 weeks" />`}
      >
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
                  />
                </td>
                <td className="py-2 text-end tabular-nums">{v as string}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Sparkline" />
    </Section>
  </div>
);

export default SparklineDocs;
