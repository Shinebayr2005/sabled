import { Section } from "./DocComponents";
import { useLang } from "../i18n";
import { KEYBOARD, keyLabel } from "../keyboard";

/** The page's keyboard map, from keyboard.ts (which the e2e test presses row by row). */
export const KeyboardSection = ({ id }: { id: string }) => {
  const lang = useLang();
  const map = KEYBOARD[id];
  if (!map) return null;
  return (
    <Section title="Keyboard">
      <div className="overflow-x-auto rounded-xl border border-line">
        <table aria-labelledby="keyboard" className="w-full text-left text-sm">
          <thead className="bg-sunken text-xs text-ink-muted">
            <tr>
              <th scope="col" className="w-[38%] px-4 py-2.5 font-medium">
                {lang === "mn" ? "Товч" : "Keys"}
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                {lang === "mn" ? "Үйлдэл" : "Action"}
              </th>
            </tr>
          </thead>
          <tbody>
            {map.rows.map((row, i) => (
              <tr key={i} className="border-t border-line align-top">
                <td className="px-4 py-2.5">
                  {row.setup?.length ? (
                    <span className="me-1.5 text-xs text-ink-muted">
                      {lang === "mn" ? "Нээлттэй үед" : "When open"}
                    </span>
                  ) : null}
                  {[...new Set(row.keys)].map((k) => (
                    <kbd
                      key={k}
                      className="me-1 inline-block rounded-md border border-line bg-sunken px-1.5 py-0.5 font-mono text-xs text-ink"
                    >
                      {keyLabel(k)}
                    </kbd>
                  ))}
                </td>
                <td className="px-4 py-2.5 text-ink-muted">{lang === "mn" ? row.mn : row.en}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
};
