import { Truncate } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const TruncateDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              CSS-ээр тасалдаг тул container-ийг дагана. Middle төгсгөлийг харагдуулна: файлын
              өргөтгөл, hash, ID. Бүтэн текст tooltip-д байх ба screen reader бүтнээр нь уншина.
            </>
          }
        >
          Cuts with CSS, so it follows the container. Middle keeps the end visible: file extensions,
          hashes, IDs. The full text is in the tooltip and read in full by screen readers.
        </Tx>
      </p>
      <Example
        playground="Truncate"
        className="w-full"
        code={`<Truncate position="middle">{fileName}</Truncate>`}
      >
        {(previewProps) => (
          <>
            <div className="flex w-64 flex-col gap-3 rounded-xl border border-line p-3 text-sm">
              <div>
                <div className="text-xs text-ink-muted">end</div>
                <Truncate {...previewProps}>
                  Quarterly report for the board meeting in December 2026.pdf
                </Truncate>
              </div>
              <div>
                <div className="text-xs text-ink-muted">middle</div>
                <Truncate position="middle">
                  Quarterly report for the board meeting in December 2026.pdf
                </Truncate>
              </div>
              <div>
                <div className="text-xs text-ink-muted">start</div>
                <Truncate position="start">
                  /home/ana/projects/sabled/packages/sabled/src/index.ts
                </Truncate>
              </div>
              <div>
                <div className="text-xs text-ink-muted">lines=2</div>
                <Truncate lines={2}>
                  Long descriptions stop after two lines with an ellipsis, so cards in a grid keep
                  the same height whatever the text says.
                </Truncate>
              </div>
            </div>
          </>
        )}
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Truncate" />
    </Section>
  </div>
);

export default TruncateDocs;
