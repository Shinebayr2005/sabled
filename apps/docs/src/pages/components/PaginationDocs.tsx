import { useState } from "react";
import { Pagination } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const Controlled = () => {
  const [page, setPage] = useState(4);
  return (
    <div className="flex flex-col items-start gap-3">
      <Pagination total={12} page={page} onChange={setPage} />
      <p className="text-sm text-ink-muted">
        Page <span className="font-medium text-ink">{page}</span> of 12
      </p>
    </div>
  );
};

const PaginationDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Pagination"
        initial={{ size: "sm" }}
        component={Pagination as never}
        include={["variant", "color", "size", "radius", "compact", "showControls", "disabled"]}
        fixedProps={{ total: 10, defaultPage: 3, siblings: 0 }}
        fixedCode={["total={10}", "defaultPage={3}", "siblings={0}"]}
      />
    </Section>

    <Section title="Basic Usage">
      <Example code={`<Pagination total={10} />`}>
        <Pagination total={10} />
      </Example>
    </Section>

    <Section title="Many pages">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Урт хүрээ цэгүүд болж хумигдах ба товчны тоо тогтмол тул удирдлага заагчийн доор
              хөдлөхгүй. Цэгүүд дээр дарахад хэд хэдэн хуудсаар үсэрнэ.
            </>
          }
        >
          Long ranges collapse into dots, and the number of buttons stays the same, so the controls
          don't move under the pointer. Clicking the dots jumps several pages.
        </Tx>
      </p>
      <Example code={`<Pagination total={50} defaultPage={20} />`}>
        <Pagination total={50} defaultPage={20} />
      </Example>
    </Section>

    <Section title="Controlled">
      <Example
        code={`const [page, setPage] = useState(4);

<Pagination total={12} page={page} onChange={setPage} />`}
      >
        <Controlled />
      </Example>
    </Section>

    <Section title="Variants">
      <Example
        className="flex flex-col gap-4"
        code={`<Pagination total={10} variant="flat" />
<Pagination total={10} variant="outlined" />
<Pagination total={10} variant="light" />
<Pagination total={10} compact variant="outlined" />`}
      >
        <Pagination total={10} variant="flat" />
        <Pagination total={10} variant="outlined" />
        <Pagination total={10} variant="light" />
        <Pagination total={10} compact variant="outlined" />
      </Example>
    </Section>

    <Section title="Colors and sizes">
      <Example
        className="flex flex-col gap-4"
        code={`<Pagination total={8} color="secondary" size="sm" />
<Pagination total={8} color="success" />
<Pagination total={8} color="danger" size="lg" radius="full" />`}
      >
        <Pagination total={8} color="secondary" size="sm" />
        <Pagination total={8} color="success" />
        <Pagination total={8} color="danger" size="lg" radius="full" />
      </Example>
    </Section>

    <Section title="Siblings and boundaries">
      <Example code={`<Pagination total={40} defaultPage={20} siblings={2} boundaries={2} />`}>
        <Pagination total={40} defaultPage={20} siblings={2} boundaries={2} />
      </Example>
    </Section>

    <Section title="Short form">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Нарийн талбарт <code>simple</code> хуудасны дугааруудын оронд «2 / 10» харуулна.{" "}
              <code>showPages={"{false}"}</code> зөвхөн Previous, Next-ийг үлдээнэ.
            </>
          }
        >
          For narrow places, <code>simple</code> shows “2 / 10” in place of the page numbers.{" "}
          <code>showPages={"{false}"}</code> leaves only Previous and Next.
        </Tx>
      </p>
      <Example
        className="flex flex-col items-start gap-4"
        code={`<Pagination simple total={10} defaultPage={2} />
<Pagination total={10} showPages={false} prevIcon="Newer" nextIcon="Older" variant="outlined" />`}
      >
        <Pagination simple total={10} defaultPage={2} aria-label="Short pagination" />
        <Pagination
          total={10}
          showPages={false}
          prevIcon="Newer"
          nextIcon="Older"
          variant="outlined"
          aria-label="Newer and older"
        />
      </Example>
    </Section>

    <Section title="Links">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>getHref</code> товчнуудыг холбоос болгоно: шинэ таб дээр нээгдэж, хайлтын систем
              дагаж чадна. Router-ийн холбоосоор зурахдаа <code>renderLink</code> ашиглана.
            </>
          }
        >
          <code>getHref</code> turns the buttons into links, which open in a new tab and which
          search engines can follow. Draw them with your router through <code>renderLink</code>.
        </Tx>
      </p>
      <Example
        code={`<Pagination
  total={10}
  page={page}
  getHref={(page) => \`/orders?page=\${page}\`}
  renderLink={({ href, ...props }) => <Link to={href!} {...props} />}
/>`}
      >
        <Pagination total={10} defaultPage={3} getHref={(page) => `#page-${page}`} />
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable
        of="Pagination"
        props={[
          { name: "variant", type: "", description: "Style of the page buttons." },
          { name: "color", type: "", description: "Color of the current page." },
          { name: "size", type: "", description: "Button size." },
          { name: "radius", type: "", description: "Corner rounding." },
        ]}
      />
    </Section>
  </div>
);

export default PaginationDocs;
