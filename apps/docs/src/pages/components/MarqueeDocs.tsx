import { Avatar, Marquee } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const logos = ["Acme", "Globex", "Initech", "Umbrella", "Hooli", "Stark", "Wayne", "Tyrell"];

const MarqueeDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Hover болон focus үед зогсох ба хөдөлгөөн багасгахыг хүссэн хүмүүст зогсонги байна.
              Хуулбарууд screen reader-ээс нуугдана.
            </>
          }
        >
          Pauses on hover and focus, and stops for people who prefer reduced motion. Copies are
          hidden from screen readers.
        </Tx>
      </p>
      <Example
        playground="Marquee"
        className="w-full"
        code={`<Marquee>{logos.map((l) => <span key={l}>{l}</span>)}</Marquee>`}
      >
        {(previewProps) => (
          <>
            <Marquee className="w-full" duration={25} {...previewProps}>
              {logos.map((l) => (
                <span key={l} className="text-xl font-semibold tracking-tight text-ink-muted">
                  {l}
                </span>
              ))}
            </Marquee>
          </>
        )}
      </Example>
    </Section>
    <Section title="Reverse and vertical">
      <Example
        className="w-full"
        code={`<Marquee reverse />\n<Marquee vertical className="h-48" />`}
      >
        <div className="flex w-full items-center gap-6">
          <Marquee reverse className="flex-1" duration={20} gap="1rem">
            {logos.map((l, i) => (
              <span
                key={l}
                className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm"
              >
                <Avatar size="sm" name={l} src={`https://i.pravatar.cc/80?img=${i + 10}`} />
                {l}
              </span>
            ))}
          </Marquee>
          <Marquee vertical className="h-48 w-32" duration={15} gap="0.75rem">
            {logos.map((l) => (
              <span key={l} className="rounded-lg bg-surface px-3 py-2 text-center text-sm">
                {l}
              </span>
            ))}
          </Marquee>
        </div>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Marquee" />
    </Section>
  </div>
);

export default MarqueeDocs;
