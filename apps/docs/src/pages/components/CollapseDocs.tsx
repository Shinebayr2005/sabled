import { useState } from "react";
import { Button, Collapse, Transition } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const CollapseDocs = () => {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(true);
  const [kind, setKind] = useState<"fade" | "scale" | "slide-up" | "pop">("pop");
  return (
    <div>
      <Section title="Collapse">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Хэмжилтгүйгээр өндрийг анимацлана (CSS grid мөр), тиймээс нээлттэй үед агуулга
                өөрчлөгдөж болно. Хаалттай агуулга keyboard болон screen reader-ээс нуугдана.
              </>
            }
          >
            Animates height without measuring (CSS grid rows), so content can change while open.
            Closed content is hidden from keyboard and screen readers.
          </Tx>
        </p>
        <Example
          playground="Collapse"
          code={`<Button aria-expanded={open} aria-controls="more" onClick={() => setOpen(!open)}>Details</Button>\n<Collapse id="more" open={open}>…</Collapse>`}
        >
          {(previewProps) => (
            <>
              <div className="flex w-full max-w-md flex-col gap-3">
                <Button
                  variant="flat"
                  aria-expanded={open}
                  aria-controls="collapse-demo"
                  onClick={() => setOpen(!open)}
                  className="self-start"
                >
                  {open ? "Hide details" : "Show details"}
                </Button>
                <Collapse id="collapse-demo" open={open} {...previewProps}>
                  <div className="rounded-xl border border-line p-4 text-sm text-ink-muted">
                    Shipping takes 2–4 days inside Mongolia. Orders over ₮150,000 ship free. You can
                    return anything within 30 days.{" "}
                    <a href="#collapse" className="text-primary-600 underline">
                      Return policy
                    </a>
                  </div>
                </Collapse>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="Transition">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx mn={<>Нэг хүүхэд элементийг бэлэн анимацтайгаар mount, unmount хийнэ.</>}>
            Mounts and unmounts one child with a preset animation.
          </Tx>
        </p>
        <Example code={`<Transition show={show} transition="pop">\n  <div>…</div>\n</Transition>`}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {(["fade", "scale", "slide-up", "pop"] as const).map((k) => (
                <Button
                  key={k}
                  size="sm"
                  variant={k === kind ? "solid" : "flat"}
                  onClick={() => setKind(k)}
                >
                  {k}
                </Button>
              ))}
              <Button size="sm" color="primary" onClick={() => setShow(!show)}>
                {show ? "Hide" : "Show"}
              </Button>
            </div>
            <div className="h-20">
              <Transition show={show} transition={kind}>
                <div className="flex h-20 w-48 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  Hello
                </div>
              </Transition>
            </div>
          </div>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Collapse" />
        <PropTable of="Transition" />
      </Section>
    </div>
  );
};

export default CollapseDocs;
