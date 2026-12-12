import { useState } from "react";
import { Affix, Button, ScrollArea } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const AffixDocs = () => {
  const [stuck, setStuck] = useState(false);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Хайрцгийг гүйлгээд үзээрэй: мөр дээд талдаа наалдаж, <code>data-stuck</code> авна.
                Жишээ үүнийг сүүдэр гаргахад ашиглажээ.
              </>
            }
          >
            Scroll the box: the bar sticks to the top and gets <code>data-stuck</code>, which the
            example uses for a shadow.
          </Tx>
        </p>
        <Example
          playground="Affix"
          className="w-full"
          code={`<Affix offsetTop={0} onChange={setStuck} className="data-[stuck]:shadow-medium">
  <Toolbar />
</Affix>`}
        >
          {(previewProps) => (
            <>
              <ScrollArea
                maxHeight={240}
                aria-label="Affix demo"
                className="w-full rounded-lg border border-line"
              >
                <div className="p-4 text-sm text-ink-muted">Scroll down ↓</div>
                <Affix
                  onChange={setStuck}
                  className="mx-4 flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-2 data-[stuck]:shadow-lg"
                  {...previewProps}
                >
                  <span className="text-sm font-medium text-ink">
                    {stuck ? "Stuck" : "Not stuck yet"}
                  </span>
                  <Button size="sm" color="primary">
                    Save
                  </Button>
                </Affix>
                {Array.from({ length: 12 }, (_, i) => (
                  <p key={i} className="px-4 py-2 text-sm text-ink-muted">
                    Paragraph {i + 1}
                  </p>
                ))}
              </ScrollArea>
            </>
          )}
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable of="Affix" />
      </Section>
    </div>
  );
};

export default AffixDocs;
