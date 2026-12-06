import { useState } from "react";
import { Modal, Button } from "sabled";

const paragraphs = Array.from({ length: 14 }, (_, i) => (
  <p key={i} className="mb-3 text-gray-600">
    Paragraph {i + 1}. Long content shows how the dialog scrolls: inside the body, or with the whole
    overlay.
  </p>
));

type Demo = null | "top" | "inside" | "outside" | "opaque" | "transparent";

const ModalOptionsDemo = () => {
  const [demo, setDemo] = useState<Demo>(null);
  const close = () => setDemo(null);
  return (
    <>
      <Button variant="flat" onClick={() => setDemo("top")}>
        placement="top"
      </Button>
      <Button variant="flat" onClick={() => setDemo("inside")}>
        scroll inside
      </Button>
      <Button variant="flat" onClick={() => setDemo("outside")}>
        scroll outside
      </Button>
      <Button variant="flat" onClick={() => setDemo("opaque")}>
        backdrop="opaque"
      </Button>
      <Button variant="flat" onClick={() => setDemo("transparent")}>
        backdrop="transparent"
      </Button>
      <Modal isOpen={demo === "top"} onClose={close} title="Near the top" placement="top">
        <p className="text-gray-600">Good for command palettes and search.</p>
      </Modal>
      <Modal isOpen={demo === "inside"} onClose={close} title="Body scrolls">
        {paragraphs}
      </Modal>
      <Modal
        isOpen={demo === "outside"}
        onClose={close}
        title="Page scrolls"
        scrollBehavior="outside"
      >
        {paragraphs}
      </Modal>
      <Modal isOpen={demo === "opaque"} onClose={close} title="Opaque backdrop" backdrop="opaque">
        <p className="text-gray-600">Dimmed, without blur.</p>
      </Modal>
      <Modal
        isOpen={demo === "transparent"}
        onClose={close}
        title="Transparent backdrop"
        backdrop="transparent"
      >
        <p className="text-gray-600">The page stays fully visible.</p>
      </Modal>
    </>
  );
};
import { CodeBlock, DemoBox, PropTable, Section, SubSection } from "../../components/DocComponents";

const ModalDocs = () => {
  // One state per demo: sharing it would open every demo modal at once
  const [isOpen, setIsOpen] = useState(false);
  const [sizeOpen, setSizeOpen] = useState(false);
  const [footerOpen, setFooterOpen] = useState(false);
  const [modalSize, setModalSize] = useState<"sm" | "md" | "lg" | "xl">("md");

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Modal</h1>
        <p className="text-xl text-gray-600">
          Modal dialogs for displaying content that requires user attention or interaction.
        </p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { Modal } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox>
          <Button color="primary" onClick={() => setIsOpen(true)}>
            Open Modal
          </Button>
          <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Modal Title">
            <p className="text-gray-600">
              This is a basic modal with some content. Click outside or press Escape to close.
            </p>
          </Modal>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`const [isOpen, setIsOpen] = useState(false);

<Button onClick={() => setIsOpen(true)}>Open Modal</Button>

<Modal 
  isOpen={isOpen} 
  onClose={() => setIsOpen(false)}
  title="Modal Title"
>
  <p>Modal content here</p>
</Modal>`}
          />
        </div>
      </Section>

      <Section title="Sizes">
        <DemoBox className="flex flex-wrap gap-4">
          {(["sm", "md", "lg", "xl"] as const).map((size) => (
            <Button
              key={size}
              variant="bordered"
              onClick={() => {
                setModalSize(size);
                setSizeOpen(true);
              }}
            >
              {{ sm: "Small", md: "Medium", lg: "Large", xl: "Extra large" }[size]}
            </Button>
          ))}
          <Modal
            isOpen={sizeOpen}
            onClose={() => setSizeOpen(false)}
            title={`${modalSize.charAt(0).toUpperCase() + modalSize.slice(1)} Modal`}
            size={modalSize}
          >
            <p className="text-gray-600">
              This is a {modalSize} sized modal. The width adjusts based on the size prop.
            </p>
          </Modal>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Modal size="sm">...</Modal>
<Modal size="md">...</Modal>
<Modal size="lg">...</Modal>
<Modal size="xl">...</Modal>`}
          />
        </div>
      </Section>

      <Section title="With Footer">
        <DemoBox>
          <Button color="primary" onClick={() => setFooterOpen(true)}>
            Open Modal with Footer
          </Button>
          <Modal
            isOpen={footerOpen}
            onClose={() => setFooterOpen(false)}
            title="Confirm Action"
            footer={
              <div className="flex gap-2 justify-end">
                <Button variant="flat" onClick={() => setFooterOpen(false)}>
                  Cancel
                </Button>
                <Button color="primary" onClick={() => setFooterOpen(false)}>
                  Confirm
                </Button>
              </div>
            }
          >
            <p className="text-gray-600">Are you sure you want to proceed with this action?</p>
          </Modal>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Modal 
  isOpen={isOpen} 
  onClose={() => setIsOpen(false)}
  title="Confirm Action"
  footer={
    <div className="flex gap-2 justify-end">
      <Button variant="flat" onClick={onClose}>Cancel</Button>
      <Button color="primary" onClick={handleConfirm}>Confirm</Button>
    </div>
  }
>
  <p>Are you sure you want to proceed?</p>
</Modal>`}
          />
        </div>
      </Section>

      <Section title="Configuration Options">
        <SubSection title="Close on Overlay Click">
          <p className="text-gray-600 mb-4">
            By default, clicking the overlay closes the modal. You can disable this:
          </p>
          <CodeBlock
            code={`<Modal closeOnOverlayClick={false}>
  {/* Content */}
</Modal>`}
          />
        </SubSection>

        <SubSection title="Close on Escape">
          <p className="text-gray-600 mb-4">
            By default, pressing Escape closes the modal. You can disable this:
          </p>
          <CodeBlock
            code={`<Modal closeOnEscape={false}>
  {/* Content */}
</Modal>`}
          />
        </SubSection>

        <SubSection title="Hide Close Button">
          <p className="text-gray-600 mb-4">You can hide the close button in the header:</p>
          <CodeBlock
            code={`<Modal showCloseButton={false}>
  {/* Content */}
</Modal>`}
          />
        </SubSection>
      </Section>

      <Section title="Placement, Scrolling and Backdrop">
        <DemoBox className="flex flex-wrap items-center gap-4">
          <ModalOptionsDemo />
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`<Modal isOpen={isOpen} onClose={close} title="Top" placement="top" />
<Modal isOpen={isOpen} onClose={close} title="Long" scrollBehavior="outside">
  {longContent}
</Modal>
<Modal isOpen={isOpen} onClose={close} title="Opaque" backdrop="opaque" />`}
          />
        </div>
      </Section>

      <Section title="API Reference">
        <PropTable
          of="Modal"
          props={[
            {
              name: "isOpen",
              type: "boolean",
              default: "false",
              description: "Controls modal visibility",
            },
            {
              name: "onClose",
              type: "() => void",
              default: "-",
              description: "Called when modal should close",
            },
            { name: "title", type: "string", default: "-", description: "Modal header title" },
            { name: "children", type: "ReactNode", default: "-", description: "Modal content" },
            {
              name: "footer",
              type: "ReactNode",
              default: "-",
              description: "Footer content (usually buttons)",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg" | "xl"',
              default: '"md"',
              description: "Modal width size",
            },
            {
              name: "closeOnOverlayClick",
              type: "boolean",
              default: "true",
              description: "Close on backdrop click",
            },
            {
              name: "closeOnEscape",
              type: "boolean",
              default: "true",
              description: "Close on Escape key",
            },
            {
              name: "showCloseButton",
              type: "boolean",
              default: "true",
              description: "Show close button in header",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default ModalDocs;
