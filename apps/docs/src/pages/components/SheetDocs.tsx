import { useState } from "react";
import { Button, Checkbox, Sheet } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const Demo = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open filters</Button>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Filters"
        description="Drag the handle down or press Escape to close."
        footer={
          <>
            <Button variant="flat" onClick={() => setOpen(false)}>
              Reset
            </Button>
            <Button color="primary" onClick={() => setOpen(false)}>
              Show results
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3 py-2">
          {["In stock", "Free shipping", "On sale", "New arrivals", "Top rated"].map((t) => (
            <Checkbox key={t}>{t}</Checkbox>
          ))}
        </div>
      </Sheet>
    </>
  );
};

const SheetDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Утсанд зориулсан доод хуудас. Хаахын тулд бариулыг өндрийнх нь дөрөвний нэгээс цааш
              доош чирэх эсвэл шидэнэ; хуруугаа дагаж, бусад үед буцаж үсэрнэ. Focus-ийг барьж,
              гүйлгээг түгжиж, Escape-ээр хаагдана. Өргөн дэлгэц дээр дээд өргөнтэйгээр голлоно.
            </>
          }
        >
          A bottom sheet for phones. Drag the handle down past a quarter of its height, or flick it,
          to close; it follows your finger and springs back otherwise. It traps focus, locks
          scrolling and closes with Escape. On wide screens it is centred with a max width.
        </Tx>
      </p>
      <Example
        playground="Sheet"
        code={`<Sheet open={open} onOpenChange={setOpen} title="Filters" footer={...}>…</Sheet>`}
      >
        <Demo />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Sheet" />
    </Section>
  </div>
);

export default SheetDocs;
