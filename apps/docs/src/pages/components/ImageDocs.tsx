import { Image, ImageGroup } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const pics = [
  { id: "1018", alt: "Mountain valley" },
  { id: "1015", alt: "River in a canyon" },
  { id: "1039", alt: "Waterfall in a forest" },
  { id: "1043", alt: "Lake at sunrise" },
];
const url = (id: string, w: number, h: number) => `https://picsum.photos/id/${id}/${w}/${h}`;

const ImageDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Анхдагчаар lazy, ачаалах үед гялалзана. <code>preview</code>-тэй үед дарахад үзэгч
              нээгдэнэ: сум, + / − томруулах, R эргүүлэх, Esc хаах.
            </>
          }
        >
          Lazy by default, shimmers while loading. With <code>preview</code> a click opens the
          viewer: arrows, + / − to zoom, R to rotate, Esc to close.
        </Tx>
      </p>
      <Example
        playground="Image"
        code={`<Image src="…" alt="Mountain valley" width={320} height={200} preview />`}
      >
        {(previewProps) => (
          <>
            <Image
              src={url("1018", 640, 400)}
              previewSrc={url("1018", 1600, 1000)}
              alt="Mountain valley"
              width={320}
              height={200}
              preview
              {...previewProps}
            />
          </>
        )}
      </Example>
    </Section>
    <Section title="Group">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx mn={<>ImageGroup доторх зургууд нэг үзэгчийг хуваалцана.</>}>
          Images inside an ImageGroup share one viewer.
        </Tx>
      </p>
      <Example code={`<ImageGroup>\n  <Image preview … />\n  <Image preview … />\n</ImageGroup>`}>
        <ImageGroup className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {pics.map((p) => (
            <Image
              key={p.id}
              src={url(p.id, 300, 300)}
              previewSrc={url(p.id, 1600, 1100)}
              alt={p.alt}
              caption={p.alt}
              width={140}
              height={140}
              radius="xl"
              preview
            />
          ))}
        </ImageGroup>
      </Example>
    </Section>
    <Section title="Fallback">
      <Example
        code={`<Image src="/missing.png" alt="Missing" />\n<Image src="/missing.png" alt="Missing" fallback={<span>No photo</span>} />`}
      >
        <div className="flex gap-4">
          <Image src="/missing.png" alt="Missing photo" width={120} height={120} />
          <Image
            src="/missing.png"
            alt="Missing photo"
            width={120}
            height={120}
            radius="full"
            fallback={
              <span className="flex size-full items-center justify-center text-sm text-ink-muted">
                No photo
              </span>
            }
          />
        </div>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Image" />
      <PropTable of="ImageGroup" />
      <PropTable of="Lightbox" />
    </Section>
  </div>
);

export default ImageDocs;
