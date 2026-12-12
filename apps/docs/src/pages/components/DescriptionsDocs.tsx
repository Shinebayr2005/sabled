import { Button, Chip, Descriptions } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const items = [
  { label: "Order", children: "#SB-1024" },
  { label: "Customer", children: "Ana Bat" },
  {
    label: "Status",
    children: (
      <Chip size="sm" color="success" variant="flat">
        Paid
      </Chip>
    ),
  },
  { label: "Total", children: "$248.00" },
  { label: "Placed", children: "9 Dec 2026, 14:20" },
  { label: "Payment", children: "Visa •••• 4242" },
  { label: "Shipping address", children: "Peace Avenue 17, Ulaanbaatar 14200", span: 3 },
];

const DescriptionsDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>Жинхэнэ тайлбарын жагсаалт (dl, dt, dd) responsive grid-д: утсан дээр нэг багана.</>
          }
        >
          A real description list (dl, dt, dd) in a responsive grid: one column on phones.
        </Tx>
      </p>
      <Example
        playground="Descriptions"
        className="w-full"
        code={`<Descriptions title="Order details" extra={<Button size="sm">Edit</Button>} items={items} />`}
      >
        {(previewProps) => (
          <>
            <Descriptions
              className="w-full"
              title="Order details"
              extra={
                <Button size="sm" variant="flat">
                  Edit
                </Button>
              }
              items={items}
              {...previewProps}
            />
          </>
        )}
      </Example>
    </Section>
    <Section title="Bordered, horizontal">
      <Example
        className="w-full"
        code={`<Descriptions bordered layout="horizontal" columns={2} items={items} />`}
      >
        <Descriptions
          className="w-full"
          bordered
          layout="horizontal"
          columns={2}
          items={items.slice(0, 6)}
        />
      </Example>
    </Section>
    <Section title="Bordered, vertical">
      <Example className="w-full" code={`<Descriptions bordered size="sm" items={items} />`}>
        <Descriptions className="w-full" bordered size="sm" items={items} />
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="Descriptions" />
    </Section>
  </div>
);

export default DescriptionsDocs;
