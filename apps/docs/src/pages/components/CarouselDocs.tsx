import { Card, Carousel } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const ids = ["1018", "1015", "1039", "1043", "1044"];
const slide = (id: string, i: number) => (
  <img
    key={id}
    src={`https://picsum.photos/id/${id}/960/480`}
    alt={`Landscape ${i + 1}`}
    className="aspect-[2/1] w-full rounded-xl object-cover"
  />
);

const CarouselDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx mn={<>Браузерын scroll-snap зам: шудрах, trackpad, сум товч бүгд ажиллана.</>}>
          A native scroll-snap track: swipe, trackpad and arrow keys all work.
        </Tx>
      </p>
      <Example className="w-full" code={`<Carousel aria-label="Landscapes">{slides}</Carousel>`}>
        <Carousel aria-label="Landscapes" className="w-full">
          {ids.map(slide)}
        </Carousel>
      </Example>
    </Section>
    <Section title="Several per view, autoplay">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx mn={<>Автомат тоглуулалт hover болон focus үед зогсох ба түр зогсоох товчтой.</>}>
          Autoplay pauses on hover and focus, and has a pause button.
        </Tx>
      </p>
      <Example
        className="w-full"
        code={`<Carousel aria-label="Plans" slidesPerView={3} autoplay={4000} loop>…</Carousel>`}
      >
        <Carousel aria-label="Plans" slidesPerView={3} autoplay={4000} loop className="w-full">
          {["Starter", "Team", "Business", "Enterprise", "Education", "Nonprofit"].map((p) => (
            <Card
              key={p}
              className="flex h-36 items-center justify-center p-6 text-lg font-semibold"
            >
              {p}
            </Card>
          ))}
        </Carousel>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Carousel" />
    </Section>
  </div>
);

export default CarouselDocs;
