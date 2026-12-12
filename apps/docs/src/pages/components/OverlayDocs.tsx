import { Overlay } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const OverlayDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Өөрийн бүтээлүүдэд зориулсан бүдгэрүүлэх давхарга: зургийн тайлбар, түгжигдсэн card,
              өөрийн modal.
            </>
          }
        >
          A dimming layer for your own compositions: image captions, locked cards, custom modals.
        </Tx>
      </p>
      <Example
        playground="Overlay"
        className="w-full"
        code={`<div className="relative">\n  <img … />\n  <Overlay gradient="linear-gradient(to top, #000c, transparent)" opacity={1} />\n</div>`}
      >
        {(previewProps) => (
          <>
            <div className="grid w-full gap-4 sm:grid-cols-2">
              <div className="relative h-48 overflow-hidden rounded-xl bg-[linear-gradient(135deg,#6366f1,#ec4899)]">
                <Overlay
                  opacity={1}
                  gradient="linear-gradient(to top, rgb(0 0 0 / .75), transparent 60%)"
                  {...previewProps}
                />
                <div className="absolute inset-x-0 bottom-0 z-20 p-4 text-[#fff]">
                  <div className="font-semibold">Gobi at dusk</div>
                  <div className="text-sm opacity-80">Photo · 2026</div>
                </div>
              </div>
              <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-xl border border-line p-4 text-sm">
                <p className="m-0 text-ink-muted">
                  Premium chart: revenue by region, month over month…
                </p>
                <Overlay blur={4} opacity={0.4} center>
                  <span className="rounded-lg bg-background px-3 py-2 text-sm font-semibold shadow">
                    Upgrade to see
                  </span>
                </Overlay>
              </div>
            </div>
          </>
        )}
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Overlay" />
    </Section>
  </div>
);

export default OverlayDocs;
