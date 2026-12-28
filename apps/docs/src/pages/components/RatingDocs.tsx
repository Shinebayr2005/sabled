import { useState } from "react";
import { Rating } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const labels = ["Terrible", "Bad", "Okay", "Good", "Wonderful"];

const faces = ["😣", "🙁", "😐", "🙂", "😄"];

const Hovered = () => {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <>
      <Rating aria-label="Quality" fractions={4} defaultValue={3.25} onHoverChange={setHover} />
      <span className="text-sm text-ink-muted">{hover ?? "–"}</span>
    </>
  );
};

const RatingDocs = () => {
  const [v, setV] = useState(3);
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Rating"
          component={Rating as never}
          include={["count", "allowHalf", "allowClear", "size", "color", "readOnly", "disabled"]}
          fixedProps={{ defaultValue: 3, "aria-label": "Rating" }}
          fixedCode={["defaultValue={3}"]}
        />
      </Section>
      <Section title="With labels">
        <Example
          className="flex items-center gap-3"
          code={`const labels = ["Terrible", "Bad", "Okay", "Good", "Wonderful"];

<Rating value={value} onValueChange={setValue} labels={labels} />`}
        >
          <Rating aria-label="Your rating" value={v} onValueChange={setV} labels={labels} />
          <span className="text-sm text-ink-muted">{labels[Math.ceil(v) - 1] ?? "No rating"}</span>
        </Example>
      </Section>
      <Section title="Custom symbol">
        <Example code={`<Rating color="danger" icon={<HeartIcon />} defaultValue={4} />`}>
          <Rating
            aria-label="Love"
            color="danger"
            defaultValue={4}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 21s-7.5-4.6-9.5-9.2C1 8.3 3.4 5 6.8 5c2 0 3.5 1.1 4.2 2.5h2C13.7 6.1 15.2 5 17.2 5 20.6 5 23 8.3 21.5 11.8 19.5 16.4 12 21 12 21z" />
              </svg>
            }
          />
        </Example>
      </Section>
      <Section title="Fractions and hover">
        <p className="leading-relaxed text-ink-muted">
          <Tx
            mn={
              <>
                <code>fractions</code> тэмдэг бүрийг хэдэн хэсэгт хуваахыг заана.{" "}
                <code>onHoverChange</code> заагчийн доорх утгыг мэдээлнэ, гарахад <code>null</code>.
              </>
            }
          >
            <code>fractions</code> says how many parts each symbol has. <code>onHoverChange</code>{" "}
            reports the value under the pointer, and <code>null</code> when it leaves.
          </Tx>
        </p>

        <Example
          className="flex items-center gap-3"
          code={`const [hover, setHover] = useState<number | null>(null);

<Rating fractions={4} defaultValue={3.25} onHoverChange={setHover} />`}
        >
          <Hovered />
        </Example>
      </Section>
      <Section title="An icon for each value">
        <p className="leading-relaxed text-ink-muted">
          <Tx
            mn={
              <>
                <code>icon</code> функц бол утга бүр өөрийн тэмдэгтэй.{" "}
                <code>highlightSelectedOnly</code> зөвхөн сонгосныг тодруулна.{" "}
                <code>emptyIcon</code> сонгоогүй үеийн тэмдэг.
              </>
            }
          >
            As a function, <code>icon</code> gives each value its own symbol.{" "}
            <code>highlightSelectedOnly</code> fills only the picked one, and <code>emptyIcon</code>{" "}
            is the symbol before it is picked.
          </Tx>
        </p>

        <Example
          code={`const faces = ["😣", "🙁", "😐", "🙂", "😄"];

<Rating
  highlightSelectedOnly
  labels={labels}
  icon={(value) => <span>{faces[value - 1]}</span>}
  emptyIcon={(value) => <span className="opacity-40 grayscale">{faces[value - 1]}</span>}
/>`}
        >
          <Rating
            aria-label="Mood"
            size="lg"
            highlightSelectedOnly
            defaultValue={4}
            labels={labels}
            icon={(value) => <span className="text-2xl leading-none">{faces[value - 1]}</span>}
            emptyIcon={(value) => (
              <span className="text-2xl leading-none opacity-40 grayscale">{faces[value - 1]}</span>
            )}
          />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Rating" />
      </Section>
    </div>
  );
};

export default RatingDocs;
