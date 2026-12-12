import { AspectRatio } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const img =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6366f1"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="300" cy="80" r="40" fill="#fde68a"/><path d="M0 300l120-140 90 90 70-60 120 110z" fill="#1e1b4b" opacity=".6"/></svg>`,
  );

const AspectRatioDocs = () => (
  <div>
    <Section title="Basic Usage">
      <Example
        playground="AspectRatio"
        className="grid w-full max-w-lg grid-cols-3 gap-3"
        code={`<AspectRatio ratio={16 / 9}>
  <img src="/cover.jpg" alt="Mountains at dusk" />
</AspectRatio>`}
      >
        {(previewProps) => (
          <>
            {[
              [16 / 9, "16 / 9"],
              [1, "1"],
              [3 / 4, "3 / 4"],
            ].map(([r, label]) => (
              <figure key={label} className="m-0">
                <AspectRatio ratio={r as number} className="rounded-lg" {...previewProps}>
                  <img src={img} alt="An illustrated landscape" />
                </AspectRatio>
                <figcaption className="mt-1 text-center font-mono text-xs text-ink-muted">
                  {label}
                </figcaption>
              </figure>
            ))}
          </>
        )}
      </Example>
    </Section>

    <Section title="Video embed">
      <Example
        className="w-full max-w-md"
        code={`<AspectRatio ratio={16 / 9}>
  <iframe src="https://www.youtube.com/embed/…" title="Product tour" />
</AspectRatio>`}
      >
        <AspectRatio className="rounded-lg border border-line bg-sunken">
          <div className="flex items-center justify-center text-sm text-ink-muted">
            16 : 9 frame
          </div>
        </AspectRatio>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="AspectRatio" />
    </Section>
  </div>
);

export default AspectRatioDocs;
