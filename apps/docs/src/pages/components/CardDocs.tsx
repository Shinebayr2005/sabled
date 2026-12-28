import { Card, Button } from "sabled";
import { Playground } from "../../components/Playground";
import { Example, PropTable, Section, SubSection } from "../../components/DocComponents";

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

      <Section title="Sizes">
        <Example
          className="space-y-4"
          code={`<Card size="sm">
  <p className="text-sm">Small padding card</p>
</Card>
<Card size="md">
  <p>Medium padding card</p>
</Card>
<Card size="lg">
  <p>Large padding card</p>
</Card>`}
        >
          <Card size="sm">
            <p className="text-sm">Small padding card</p>
          </Card>
          <Card size="md">
            <p>Medium padding card</p>
          </Card>
          <Card size="lg">
            <p>Large padding card</p>
          </Card>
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
        <SubSection title="Hoverable">
          <Example
            code={`<Card hoverable className="max-w-sm p-4">
  <h4 className="font-semibold mb-2">Hover me</h4>
  <p className="text-sm text-gray-600">This card lifts on hover</p>
</Card>`}
          >
            <Card hoverable className="max-w-sm p-4">
              <h4 className="font-semibold mb-2">Hover me</h4>
              <p className="text-sm text-ink-muted">This card lifts on hover</p>
            </Card>
          </Example>
        </SubSection>

        <SubSection title="Pressable">
          <Example
            code={`<Card pressable onClick={() => alert('Clicked!')}>
  <h4>Click me</h4>
  <p>This card is clickable</p>
</Card>`}
          >
            <Card pressable onClick={() => alert("Card clicked!")} className="max-w-sm p-4">
              <h4 className="font-semibold mb-2">Click me</h4>
              <p className="text-sm text-ink-muted">This card is clickable</p>
            </Card>
          </Example>
        </SubSection>
      </Section>

      <Section title="Radius">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Card radius="none" className="w-32 h-24 flex items-center justify-center">
  <span className="text-sm">none</span>
</Card>
<Card radius="sm" className="w-32 h-24 flex items-center justify-center">
  <span className="text-sm">sm</span>
</Card>
<Card radius="md" className="w-32 h-24 flex items-center justify-center">
  <span className="text-sm">md</span>
</Card>
<Card radius="lg" className="w-32 h-24 flex items-center justify-center">
  <span className="text-sm">lg</span>
</Card>
<Card radius="xl" className="w-32 h-24 flex items-center justify-center">
  <span className="text-sm">xl</span>
</Card>`}
        >
          <Card radius="none" className="w-32 h-24 flex items-center justify-center">
            <span className="text-sm">none</span>
          </Card>
          <Card radius="sm" className="w-32 h-24 flex items-center justify-center">
            <span className="text-sm">sm</span>
          </Card>
          <Card radius="md" className="w-32 h-24 flex items-center justify-center">
            <span className="text-sm">md</span>
          </Card>
          <Card radius="lg" className="w-32 h-24 flex items-center justify-center">
            <span className="text-sm">lg</span>
          </Card>
          <Card radius="xl" className="w-32 h-24 flex items-center justify-center">
            <span className="text-sm">xl</span>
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
        <PropTable
          of="Card"
          props={[
            {
              name: "variant",
              type: '"flat" | "faded" | "outlined" | "shadow" | "filled"',
              default: '"flat"',
              description: "The visual style of the card",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description: "Padding size of the card",
            },
            {
              name: "radius",
              type: '"none" | "sm" | "md" | "lg" | "xl"',
              default: '"lg"',
              description: "Border radius",
            },
            {
              name: "shadow",
              type: '"none" | "sm" | "md" | "lg" | "xl"',
              default: '"sm"',
              description: "Shadow size for shadow variant",
            },
            {
              name: "hoverable",
              type: "boolean",
              default: "false",
              description: "Adds hover animation",
            },
            {
              name: "pressable",
              type: "boolean",
              default: "false",
              description: "Makes card clickable",
            },
            {
              name: "blurred",
              type: "boolean",
              default: "false",
              description: "Adds backdrop blur",
            },
            { name: "header", type: "ReactNode", default: "-", description: "Header content" },
            { name: "footer", type: "ReactNode", default: "-", description: "Footer content" },
            {
              name: "fullWidth",
              type: "boolean",
              default: "false",
              description: "Makes card full width",
            },
            {
              name: "onClick",
              type: "() => void",
              default: "-",
              description: "Click handler for pressable cards",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default CardDocs;
