import { Anchor } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const sections = ["Overview", "Install", "Usage", "Theming", "FAQ"];

const AnchorDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Хуудасны эсвэл дурын container-ийн гүйлгээг дагана; docs-ын «Энэ хуудсанд» хэсэг яг
              ингэж ажилладаг.
            </>
          }
        >
          Follows the scroll of the page or of any container; the docs' own “On this page” works the
          same way.
        </Tx>
      </p>
      <Example
        playground="Anchor"
        className="w-full"
        code={`<Anchor container={() => box.current} offset={8} items={[{ href: "#overview", title: "Overview" }, …]} />`}
      >
        {(previewProps) => (
          <>
            <div className="flex w-full gap-2 @[23rem]/example:gap-3">
              <div
                id="anchor-demo"
                className="h-64 min-w-0 flex-1 overflow-auto [overflow-wrap:anywhere] rounded-xl border border-line p-3 @[23rem]/example:p-4"
              >
                {sections.map((s) => (
                  <section key={s} id={`demo-${s.toLowerCase()}`} className="mb-6">
                    <h3 className="mb-2 font-semibold">{s}</h3>
                    <p className="text-sm text-ink-muted">
                      {"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ".repeat(
                        3,
                      )}
                    </p>
                  </section>
                ))}
              </div>
              <Anchor
                className="w-24 shrink-0 self-start @[23rem]/example:w-32"
                offset={8}
                container={() => document.getElementById("anchor-demo")}
                items={sections.map((s) => ({ href: `#demo-${s.toLowerCase()}`, title: s }))}
                {...previewProps}
              />
            </div>
          </>
        )}
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Anchor" />
    </Section>
  </div>
);

export default AnchorDocs;
