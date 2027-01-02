import { Card, Button } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section } from "../../components/DocComponents";

const CardDocs = () => {
  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Card"
          component={Card as never}
          include={[
            "variant",
            "shadow",
            "radius",
            "size",
            "hoverable",
            "pressable",
            "blurred",
            "loading",
            "disabled",
          ]}
          children="Cards group content and actions about one subject."
          fixedProps={{ title: "Card title" }}
          fixedCode={['title="Card title"']}
          frame={(node) => <div className="w-full max-w-sm">{node}</div>}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          code={`<Card>
  <h3>Card Title</h3>
  <p>This is a basic card component with some content inside.</p>
</Card>`}
        >
          <Card className="max-w-sm">
            <h3 className="text-lg font-semibold mb-2">Card Title</h3>
            <p className="text-ink-muted">
              This is a basic card component with some content inside.
            </p>
          </Card>
        </Example>
      </Section>

      <Section title="Variants">
        <Example
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
          code={`<Card variant="flat" className="p-4">
  <h4 className="font-semibold mb-2">Flat</h4>
  <p className="text-sm text-gray-600">Default flat card style</p>
</Card>
<Card variant="outlined" className="p-4">
  <h4 className="font-semibold mb-2">Outlined</h4>
  <p className="text-sm text-gray-600">Card with visible border</p>
</Card>
<Card variant="faded" className="p-4">
  <h4 className="font-semibold mb-2">Faded</h4>
  <p className="text-sm text-gray-600">Subtle faded background</p>
</Card>
<Card variant="shadow" shadow="lg" className="p-4">
  <h4 className="font-semibold mb-2">Shadow</h4>
  <p className="text-sm text-gray-600">Card with shadow effect</p>
</Card>
<Card variant="filled" className="p-4">
  <h4 className="font-semibold mb-2">Filled</h4>
  <p className="text-sm text-gray-600">A quiet block without a line</p>
</Card>`}
        >
          <Card variant="flat" className="p-4">
            <h4 className="font-semibold mb-2">Flat</h4>
            <p className="text-sm text-ink-muted">Default flat card style</p>
          </Card>
          <Card variant="outlined" className="p-4">
            <h4 className="font-semibold mb-2">Outlined</h4>
            <p className="text-sm text-ink-muted">Card with visible border</p>
          </Card>
          <Card variant="faded" className="p-4">
            <h4 className="font-semibold mb-2">Faded</h4>
            <p className="text-sm text-ink-muted">Subtle faded background</p>
          </Card>
          <Card variant="shadow" shadow="lg" className="p-4">
            <h4 className="font-semibold mb-2">Shadow</h4>
            <p className="text-sm text-ink-muted">Card with shadow effect</p>
          </Card>
          <Card variant="filled" className="p-4">
            <h4 className="font-semibold mb-2">Filled</h4>
            <p className="text-sm text-ink-muted">A quiet block without a line</p>
          </Card>
        </Example>
      </Section>

      <Section title="Sizes and radius">
        <Example
          className="flex flex-col gap-4"
          code={`<Card size="sm">Small padding</Card>
<Card size="lg">Large padding</Card>
<Card radius="xl">…</Card>`}
        >
          <Card size="sm">
            <p>Small padding</p>
          </Card>
          <Card size="md">
            <p>Medium padding</p>
          </Card>
          <Card size="lg">
            <p>Large padding</p>
          </Card>
          <div className="flex flex-wrap gap-4">
            {(["none", "sm", "md", "lg", "xl"] as const).map((r) => (
              <Card key={r} radius={r} className="flex h-20 w-24 items-center justify-center">
                <span className="text-sm">{r}</span>
              </Card>
            ))}
          </div>
        </Example>
      </Section>

      <Section title="With Header and Footer">
        <Example
          code={`<Card 
  header={<h3>Card Header</h3>}
  footer={
    <div className="flex gap-2">
      <Button variant="flat">Cancel</Button>
      <Button color="primary">Confirm</Button>
    </div>
  }
>
  <p>Card content here</p>
</Card>`}
        >
          <Card
            className="max-w-sm"
            header={<h3 className="font-semibold">Card Header</h3>}
            footer={
              <div className="flex gap-2 justify-end">
                <Button variant="flat" size="sm">
                  Cancel
                </Button>
                <Button color="primary" size="sm">
                  Confirm
                </Button>
              </div>
            }
          >
            <p className="text-ink-muted">
              This card has a header and footer section with actions.
            </p>
          </Card>
        </Example>
      </Section>

      <Section title="Interactive Cards">
        <Example
          className="grid w-full gap-4 sm:grid-cols-2"
          code={`<Card hoverable title="Hover me">This card lifts on hover</Card>
<Card pressable onClick={open} title="Click me">This card is a button</Card>`}
        >
          <Card hoverable title="Hover me">
            <p className="text-sm text-ink-muted">This card lifts on hover</p>
          </Card>
          <Card pressable onClick={() => alert("Card clicked!")} title="Click me">
            <p className="text-sm text-ink-muted">This card is a button</p>
          </Card>
        </Example>
      </Section>

      <Section title="Blurred Card">
        <Example
          className="bg-linear-to-r from-purple-400 to-pink-400 p-8 rounded-xl"
          code={`<Card blurred className="max-w-sm p-4">
  <h4 className="font-semibold mb-2">Blurred Card</h4>
  <p className="text-sm text-gray-600">
    This card has a blur effect that shows the background through.
  </p>
</Card>`}
        >
          <Card blurred className="max-w-sm p-4">
            <h4 className="font-semibold mb-2">Blurred Card</h4>
            <p className="text-sm text-ink-muted">
              This card has a blur effect that shows the background through.
            </p>
          </Card>
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable of="Card" />
      </Section>
    </div>
  );
};

export default CardDocs;
