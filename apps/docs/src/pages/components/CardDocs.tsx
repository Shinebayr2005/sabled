import { Card, Button } from "sabled";
import { CodeBlock, DemoBox, PropTable, Section, SubSection } from "../../components/DocComponents";

const CardDocs = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Card</h1>
        <p className="text-xl text-gray-600">
          Cards are containers for displaying content and actions on a single topic.
        </p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { Card } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox>
          <Card className="max-w-sm">
            <h3 className="text-lg font-semibold mb-2">Card Title</h3>
            <p className="text-gray-600">
              This is a basic card component with some content inside.
            </p>
          </Card>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Card>
  <h3>Card Title</h3>
  <p>This is a basic card component with some content inside.</p>
</Card>`}
          />
        </div>
      </Section>

      <Section title="Variants">
        <DemoBox className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card variant="flat" className="p-4">
            <h4 className="font-semibold mb-2">Flat</h4>
            <p className="text-sm text-gray-600">Default flat card style</p>
          </Card>
          <Card variant="bordered" className="p-4">
            <h4 className="font-semibold mb-2">Bordered</h4>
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
        </DemoBox>
      </Section>

      <Section title="Sizes">
        <DemoBox className="space-y-4">
          <Card size="sm">
            <p className="text-sm">Small padding card</p>
          </Card>
          <Card size="md">
            <p>Medium padding card</p>
          </Card>
          <Card size="lg">
            <p>Large padding card</p>
          </Card>
        </DemoBox>
      </Section>

      <Section title="With Header and Footer">
        <DemoBox>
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
            <p className="text-gray-600">This card has a header and footer section with actions.</p>
          </Card>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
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
          />
        </div>
      </Section>

      <Section title="Interactive Cards">
        <SubSection title="Hoverable">
          <DemoBox>
            <Card isHoverable className="max-w-sm p-4">
              <h4 className="font-semibold mb-2">Hover me</h4>
              <p className="text-sm text-gray-600">This card lifts on hover</p>
            </Card>
          </DemoBox>
        </SubSection>

        <SubSection title="Pressable">
          <DemoBox>
            <Card isPressable onClick={() => alert("Card clicked!")} className="max-w-sm p-4">
              <h4 className="font-semibold mb-2">Click me</h4>
              <p className="text-sm text-gray-600">This card is clickable</p>
            </Card>
          </DemoBox>
          <div className="mt-4">
            <CodeBlock
              code={`<Card isPressable onClick={() => alert('Clicked!')}>
  <h4>Click me</h4>
  <p>This card is clickable</p>
</Card>`}
            />
          </div>
        </SubSection>
      </Section>

      <Section title="Radius">
        <DemoBox className="flex flex-wrap gap-4">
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
        </DemoBox>
      </Section>

      <Section title="Blurred Card">
        <DemoBox className="bg-linear-to-r from-purple-400 to-pink-400 p-8 rounded-xl">
          <Card isBlurred className="max-w-sm p-4">
            <h4 className="font-semibold mb-2">Blurred Card</h4>
            <p className="text-sm text-gray-600">
              This card has a blur effect that shows the background through.
            </p>
          </Card>
        </DemoBox>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Card"
          props={[
            {
              name: "variant",
              type: '"flat" | "faded" | "bordered" | "shadow"',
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
              name: "isHoverable",
              type: "boolean",
              default: "false",
              description: "Adds hover animation",
            },
            {
              name: "isPressable",
              type: "boolean",
              default: "false",
              description: "Makes card clickable",
            },
            {
              name: "isBlurred",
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
