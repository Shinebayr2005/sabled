import { Card, Carousel } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

// Slides drawn from the theme colours, so they follow light, dark and setTheme().
const tones: [string, string][] = [
  ["primary-500", "secondary-500"],
  ["secondary-500", "danger-500"],
  ["primary-600", "primary-400"],
  ["danger-500", "secondary-600"],
  ["secondary-600", "primary-500"],
  ["primary-500", "danger-400"],
  ["secondary-500", "primary-700"],
  ["danger-600", "primary-500"],
];
const Tile = ({ n, className = "aspect-[2/1]" }: { n: number; className?: string }) => {
  const [a, b] = tones[(n - 1) % tones.length];
  return (
    <div
      className={`flex ${className} w-full flex-col justify-end rounded-xl p-5 text-white shadow-sm`}
      style={{ background: `linear-gradient(135deg, var(--color-${a}), var(--color-${b}))` }}
    >
      <span className="text-xs font-medium uppercase tracking-widest opacity-80">Slide</span>
      <span className="text-3xl font-semibold tabular-nums">{n}</span>
    </div>
  );
};
const tiles = (count: number, className?: string) =>
  Array.from({ length: count }, (_, i) => <Tile key={i} n={i + 1} className={className} />);

const photos = ["1018", "1015", "1039", "1043", "1044", "1036"];
const photo = (id: string, i: number) => (
  <img
    key={id}
    src={`https://picsum.photos/id/${id}/960/540`}
    alt={`Landscape ${i + 1}`}
    draggable={false}
    className="aspect-video w-full rounded-xl object-cover"
  />
);
const thumb = (id: string) => (
  <img
    key={id}
    src={`https://picsum.photos/id/${id}/160/120`}
    alt=""
    draggable={false}
    className="size-full object-cover"
  />
);

const CarouselDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Carousel"
        component={Carousel as never}
        include={["effect", "pagination", "loop", "centered", "freeMode", "mousewheel"]}
        initial={{ effect: "slide", pagination: "dots" }}
        fixedProps={{ "aria-label": "Slides", children: tiles(6), className: "w-full" }}
        fixedCode={['aria-label="Slides"']}
        childrenCode="{slides}"
        frame={(node) => <div className="w-full max-w-xl px-1">{node}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Браузерын scroll-snap зам: шудрах, trackpad, сум товч бүгд ажиллана. Slide бүр өөрийн
              дугаар болон нийт тоогоо screen reader-т хэлнэ.
            </>
          }
        >
          A native scroll-snap track: swipe, trackpad and arrow keys all work. Each slide tells
          screen readers its number and the total.
        </Tx>
      </p>
      <Example className="w-full" code={`<Carousel aria-label="Landscapes">{slides}</Carousel>`}>
        <Carousel aria-label="Landscapes" className="w-full">
          {photos.slice(0, 5).map(photo)}
        </Carousel>
      </Example>
    </Section>

    <Section title="Effects">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              <code>effect</code>: <code>fade</code> зөөлөн шилжинэ, <code>cards</code> шудардаг
              овоо, <code>coverflow</code> хөршүүдээ эргүүлж харуулна (хөрш дээр дарахад тэр рүү
              очно). Гурвуулаа хулгана, хуруугаар чирэхэд дагана.
            </>
          }
        >
          <code>effect</code>: <code>fade</code> cross-fades, <code>cards</code> is a stack you
          swipe through, <code>coverflow</code> turns the neighbours away (press one to go there).
          All three follow a mouse or finger drag.
        </Tx>
      </p>
      <Example
        className="grid w-full gap-8 md:grid-cols-2"
        code={`<Carousel aria-label="Fade" effect="fade" loop>{slides}</Carousel>
<Carousel aria-label="Cards" effect="cards" pagination="fraction">{slides}</Carousel>
<Carousel aria-label="Coverflow" effect="coverflow" slidesPerView={2} loop>{slides}</Carousel>`}
      >
        <Carousel aria-label="Fade" effect="fade" loop>
          {tiles(5)}
        </Carousel>
        <Carousel aria-label="Cards" effect="cards" pagination="fraction" className="px-2">
          {tiles(6, "aspect-[4/3]")}
        </Carousel>
        <Carousel
          aria-label="Coverflow"
          effect="coverflow"
          slidesPerView={2}
          loop
          className="md:col-span-2"
        >
          {tiles(7, "aspect-square")}
        </Carousel>
      </Example>
    </Section>

    <Section title="Pagination">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              <code>pagination</code>: <code>dots</code> (анхдагч), олон slide-д зориулсан{" "}
              <code>dynamic</code>, <code>fraction</code> (3 / 10), <code>progress</code> мөр, эсвэл{" "}
              <code>none</code>.
            </>
          }
        >
          <code>pagination</code>: <code>dots</code> (default), <code>dynamic</code> for many
          slides, <code>fraction</code> (3 / 10), a <code>progress</code> bar, or <code>none</code>.
        </Tx>
      </p>
      <Example
        className="grid w-full gap-8 md:grid-cols-3"
        code={`<Carousel aria-label="Dynamic" pagination="dynamic">{slides}</Carousel>
<Carousel aria-label="Fraction" pagination="fraction">{slides}</Carousel>
<Carousel aria-label="Progress" pagination="progress">{slides}</Carousel>`}
      >
        <Carousel aria-label="Dynamic" pagination="dynamic" arrows="hover">
          {tiles(12, "aspect-[4/3]")}
        </Carousel>
        <Carousel aria-label="Fraction" pagination="fraction" arrows="hover">
          {tiles(10, "aspect-[4/3]")}
        </Carousel>
        <Carousel aria-label="Progress" pagination="progress" arrows="hover">
          {tiles(8, "aspect-[4/3]")}
        </Carousel>
      </Example>
    </Section>

    <Section title="Several per view and breakpoints">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              <code>slidesPerView</code> бутархай байж болно (дараагийнх нь цухуйна).{" "}
              <code>breakpoints</code> carousel-ийн өөрийн өргөнөөр хэмжигддэг тул sidebar, card
              дотор ч зөв ажиллана. Цонхоо нарийсгаад үзээрэй.
            </>
          }
        >
          <code>slidesPerView</code> can be a fraction (the next slide peeks in).{" "}
          <code>breakpoints</code> are measured on the carousel itself, so they also work inside
          sidebars and cards. Narrow the window to try it.
        </Tx>
      </p>
      <Example
        className="w-full"
        code={`<Carousel
  aria-label="Plans"
  slidesPerView={1.2}
  gap={12}
  breakpoints={{ 480: { slidesPerView: 2.2 }, 720: { slidesPerView: 3, gap: 16 } }}
>
  {plans}
</Carousel>`}
      >
        <Carousel
          aria-label="Plans"
          slidesPerView={1.2}
          gap={12}
          breakpoints={{ 480: { slidesPerView: 2.2 }, 720: { slidesPerView: 3, gap: 16 } }}
          className="w-full"
        >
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

    <Section title="Centered, free mode and auto width">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              <code>centered</code> одоогийн slide-ийг голд барина. <code>freeMode</code> slide дээр
              зогсолгүй чөлөөтэй гүйлгэнэ. <code>slidesPerView="auto"</code> slide бүрийн өөрийн
              өргөнийг хадгална (chip, tag-ийн мөр).
            </>
          }
        >
          <code>centered</code> keeps the current slide in the middle. <code>freeMode</code> scrolls
          without stopping on slides. <code>slidesPerView="auto"</code> keeps each slide's own
          width, as in a row of chips or tags.
        </Tx>
      </p>
      <Example
        className="flex w-full flex-col gap-8"
        code={`<Carousel aria-label="Centered" centered slidesPerView={1.6}>{slides}</Carousel>
<Carousel aria-label="Topics" slidesPerView="auto" freeMode gap={8} pagination="none">
  {topics.map((t) => <Chip key={t}>{t}</Chip>)}
</Carousel>`}
      >
        <Carousel aria-label="Centered" centered slidesPerView={1.6} defaultIndex={2}>
          {tiles(6)}
        </Carousel>
        <Carousel
          aria-label="Topics"
          slidesPerView="auto"
          freeMode
          gap={8}
          pagination="none"
          arrows="hover"
        >
          {[
            "Design systems",
            "Accessibility",
            "Motion",
            "Typography",
            "Color",
            "Dark mode",
            "Forms",
            "Data tables",
            "Charts",
            "Navigation",
            "Performance",
            "Testing",
          ].map((t) => (
            <span
              key={t}
              className="inline-flex h-9 items-center whitespace-nowrap rounded-full border border-line bg-default-100 px-4 text-sm font-medium"
            >
              {t}
            </span>
          ))}
        </Carousel>
      </Example>
    </Section>

    <Section title="Autoplay">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Цагираг дараагийн slide хүртэлх хугацааг харуулна. Hover, focus үед зогсох ба түр
              зогсоох товчтой (WCAG 2.2.2). <code>mousewheel</code> дугуйгаар нэг нэгээр нь
              шилжүүлнэ.
            </>
          }
        >
          A ring shows the time until the next slide. It pauses on hover and focus and has a pause
          button (WCAG 2.2.2). <code>mousewheel</code> moves one slide per wheel turn.
        </Tx>
      </p>
      <Example
        className="w-full"
        code={`<Carousel
  aria-label="Highlights"
  autoplay={3500}
  loop
  mousewheel
  pagination="progress"
>
  {slides}
</Carousel>`}
      >
        <Carousel
          aria-label="Highlights"
          autoplay={3500}
          loop
          mousewheel
          pagination="progress"
          className="w-full"
        >
          {tiles(5)}
        </Carousel>
      </Example>
    </Section>

    <Section title="Thumbnails gallery">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              <code>thumbnails</code> slide бүрт нэг жижиг зураг авч, доор нь дарж сонгох мөр
              гаргана. Одоогийнх нь харагдах хэсэгтээ гүйнэ.
            </>
          }
        >
          <code>thumbnails</code> takes one preview per slide and shows a row to pick from. The
          current one scrolls into view.
        </Tx>
      </p>
      <Example
        className="w-full"
        code={`<Carousel aria-label="Gallery" effect="fade" thumbnails={photos.map(thumb)}>
  {photos.map(photo)}
</Carousel>`}
      >
        <Carousel
          aria-label="Gallery"
          effect="fade"
          thumbnails={photos.map(thumb)}
          className="w-full max-w-2xl"
        >
          {photos.map(photo)}
        </Carousel>
      </Example>
    </Section>

    <Section title="Vertical">
      <Example
        className="w-full"
        code={`<Carousel
  aria-label="Stories"
  orientation="vertical"
  pagination="fraction"
  className="h-72"
>
  {slides}
</Carousel>`}
      >
        <Carousel
          aria-label="Stories"
          orientation="vertical"
          pagination="fraction"
          className="h-72 w-full max-w-sm"
        >
          {tiles(5, "h-full")}
        </Carousel>
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Carousel" />
    </Section>
  </div>
);

export default CarouselDocs;
