import { ScrollArea } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const tags = Array.from({ length: 40 }, (_, i) => `v1.${40 - i}.0`);
const Lines = () => (
  <ul className="m-0 list-none p-0">
    {tags.map((t) => (
      <li
        key={t}
        className="border-b border-line px-3 py-2 font-mono text-sm text-ink last:border-0"
      >
        {t}
      </li>
    ))}
  </ul>
);

const ScrollAreaDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="ScrollArea"
        component={ScrollArea as never}
        include={["scrollbar", "fade"]}
        fixedProps={{ maxHeight: 220, "aria-label": "Releases", children: <Lines /> }}
        fixedCode={["maxHeight={220}", 'aria-label="Releases"']}
        childrenCode="…"
        frame={(node) => <div className="w-56 rounded-lg border border-line">{node}</div>}
      />
    </Section>

    <Section title="Horizontal">
      <Example
        className="w-full max-w-md"
        code={`<ScrollArea orientation="horizontal" aria-label="Photos">
  <div className="flex gap-3">…</div>
</ScrollArea>`}
      >
        <ScrollArea orientation="horizontal" aria-label="Photos" className="w-full">
          <div className="flex w-max gap-3 pb-2">
            {Array.from({ length: 12 }, (_, i) => (
              <div
                key={i}
                className="flex size-24 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-sm text-ink"
              >
                {i + 1}
              </div>
            ))}
          </div>
        </ScrollArea>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="ScrollArea" />
    </Section>
  </div>
);

export default ScrollAreaDocs;
