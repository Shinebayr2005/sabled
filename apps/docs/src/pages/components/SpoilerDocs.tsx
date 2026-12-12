import { Spoiler } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const SpoilerDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx mn={<>Агуулга maxHeight-аас өндөр үед л товч гарч ирнэ.</>}>
          The button appears only when the content is taller than maxHeight.
        </Tx>
      </p>
      <Example playground="Spoiler" code={`<Spoiler maxHeight={96}>…</Spoiler>`}>
        {(previewProps) => (
          <>
            <Spoiler maxHeight={96} className="max-w-md text-sm text-ink-muted" {...previewProps}>
              <p className="mt-0">
                The Gobi is a large desert region in Asia. It covers parts of northern and
                northwestern China and southern Mongolia. Its basins are bounded by the Altai
                Mountains and the grasslands and steppes of Mongolia on the north.
              </p>
              <p>
                It is notable in history as part of the great Mongol Empire and as the location of
                several important cities along the Silk Road. It is a rain shadow desert formed by
                the Tibetan Plateau blocking precipitation from the Indian Ocean.
              </p>
              <p className="mb-0">
                Famous for dinosaur fossils, including the first dinosaur eggs found.
              </p>
            </Spoiler>
          </>
        )}
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Spoiler" />
    </Section>
  </div>
);

export default SpoilerDocs;
