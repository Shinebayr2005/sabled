import { useState } from "react";
import { Modal, Button, Input } from "sabled";

const paragraphs = Array.from({ length: 14 }, (_, i) => (
  <p key={i} className="mb-3 text-ink-muted">
    Paragraph {i + 1}. Long content shows how the dialog scrolls: inside the body, or with the whole
    overlay.
  </p>
));

type Demo = null | "top" | "inside" | "outside" | "opaque" | "transparent";

const DraftModal = () => {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("closed");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="flat" onClick={() => setOpen(true)}>
        Write feedback
      </Button>
      <span className="text-small text-default-600">Motion ended: {last}</span>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Feedback"
        keepMounted
        afterOpenChange={(isOpen) => setLast(isOpen ? "open" : "closed")}
      >
        <Input label="Message" placeholder="Type, close, open again" />
      </Modal>
    </div>
  );
};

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
      <Modal open={demo === "top"} onClose={close} title="Near the top" placement="top">
        <p className="text-ink-muted">
          <Tx mn={<>Command palette болон хайлтад тохиромжтой.</>}>
            Good for command palettes and search.
          </Tx>
        </p>
      </Modal>
      <Modal open={demo === "inside"} onClose={close} title="Body scrolls">
        {paragraphs}
      </Modal>
      <Modal
        open={demo === "outside"}
        onClose={close}
        title="Page scrolls"
        scrollBehavior="outside"
      >
        {paragraphs}
      </Modal>
      <Modal open={demo === "opaque"} onClose={close} title="Opaque backdrop" backdrop="opaque">
        <p className="text-ink-muted">
          <Tx mn={<>Бүдгэрүүлсэн, blur-гүй.</>}>Dimmed, without blur.</Tx>
        </p>
      </Modal>
      <Modal
        open={demo === "transparent"}
        onClose={close}
        title="Transparent backdrop"
        backdrop="transparent"
      >
        <p className="text-ink-muted">
          <Tx mn={<>Хуудас бүрэн харагдсаар байна.</>}>The page stays fully visible.</Tx>
        </p>
      </Modal>
    </>
  );
};
import { CodeBlock, Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

const ModalPlay = (props: Record<string, unknown>) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open modal</Button>
      <Modal
        {...props}
        open={open}
        onClose={() => setOpen(false)}
        title="Modal Title"
        footer={
          <Button color="primary" onClick={() => setOpen(false)}>
            Got it
          </Button>
        }
      >
        <p>Change the controls, then open the modal again to see the difference.</p>
      </Modal>
    </>
  );
};

const ModalDocs = () => {
  // One state per demo: sharing it would open every demo modal at once
  const [isOpen, setIsOpen] = useState(false);
  const [sizeOpen, setSizeOpen] = useState(false);
  const [footerOpen, setFooterOpen] = useState(false);
  const [modalSize, setModalSize] = useState<"sm" | "md" | "lg" | "xl">("md");

  return (
    <div>
      <Section title="Playground">
        <Playground
          of="Modal"
          component={ModalPlay as never}
          include={["size", "placement", "backdrop", "scrollBehavior", "showCloseButton"]}
          fixedCode={["open={isOpen}", "onClose={() => setIsOpen(false)}", 'title="Modal Title"']}
          childrenCode="…"
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          code={`const [isOpen, setIsOpen] = useState(false);

<Button onClick={() => setIsOpen(true)}>Open Modal</Button>

<Modal 
  open={isOpen} 
  onClose={() => setIsOpen(false)}
  title="Modal Title"
>
  <p>Modal content here</p>
</Modal>`}
        >
          <Button color="primary" onClick={() => setIsOpen(true)}>
            Open Modal
          </Button>
          <Modal open={isOpen} onClose={() => setIsOpen(false)} title="Modal Title">
            <p className="text-ink-muted">
              This is a basic modal with some content. Click outside or press Escape to close.
            </p>
          </Modal>
        </Example>
      </Section>

      <Section title="Sizes">
        <Example
          className="flex flex-wrap gap-4"
          code={`<Modal size="sm">...</Modal>
<Modal size="md">...</Modal>
<Modal size="lg">...</Modal>
<Modal size="xl">...</Modal>`}
        >
          {(["sm", "md", "lg", "xl"] as const).map((size) => (
            <Button
              key={size}
              variant="outlined"
              onClick={() => {
                setModalSize(size);
                setSizeOpen(true);
              }}
            >
              {{ sm: "Small", md: "Medium", lg: "Large", xl: "Extra large" }[size]}
            </Button>
          ))}
          <Modal
            open={sizeOpen}
            onClose={() => setSizeOpen(false)}
            title={`${modalSize.charAt(0).toUpperCase() + modalSize.slice(1)} Modal`}
            size={modalSize}
          >
            <p className="text-ink-muted">
              This is a {modalSize} sized modal. The width adjusts based on the size prop.
            </p>
          </Modal>
        </Example>
      </Section>

      <Section title="With Footer">
        <Example
          code={`import { useState } from "react";
import { Button, Modal } from "sabled";

export default function ActionDialog() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button color="primary" onClick={(event) => {
        if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus({ preventScroll: true });
        setOpen(true);
      }}>Open Modal with Footer</Button>
      <Modal open={open} onClose={close} title="Confirm Action"
        footer={<>
          <Button variant="flat" onClick={close}>Cancel</Button>
          <Button color="primary" onClick={close}>Confirm</Button>
        </>}>
        Are you sure you want to proceed with this action?
      </Modal>
    </>
  );
}`}
        >
          <Button
            color="primary"
            onClick={(event) => {
              // Pointer activation in WebKit does not focus buttons automatically.
              if (event.currentTarget instanceof HTMLElement)
                event.currentTarget.focus({ preventScroll: true });
              setFooterOpen(true);
            }}
          >
            Open Modal with Footer
          </Button>
          <Modal
            open={footerOpen}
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
            <p className="text-ink-muted">Are you sure you want to proceed with this action?</p>
          </Modal>
        </Example>
      </Section>

      <Section title="Ways to close">
        <p className="mb-4 text-ink-muted">
          <Tx
            mn={
              <>
                Modal нь overlay дээр дарах, Escape дарах, гарчгийн товчоор хаагдана. Аль нэгийг нь
                унтрааж болно.
              </>
            }
          >
            A press on the overlay, Escape and the button in the header close the modal. Turn any of
            them off.
          </Tx>
        </p>
        <CodeBlock
          code={`<Modal closeOnOverlayClick={false}>…</Modal>
<Modal closeOnEscape={false}>…</Modal>
<Modal showCloseButton={false}>…</Modal>`}
        />
      </Section>

      <Section title="Placement, Scrolling and Backdrop">
        <Example
          className="flex flex-wrap items-center gap-4"
          code={`<Modal open={isOpen} onClose={close} title="Top" placement="top" />
<Modal open={isOpen} onClose={close} title="Long" scrollBehavior="outside">
  {longContent}
</Modal>
<Modal open={isOpen} onClose={close} title="Opaque" backdrop="opaque" />`}
        >
          <ModalOptionsDemo />
        </Example>
      </Section>

      <Section title="Keep the content while closed">
        <Example
          code={`<Modal
  open={open}
  onClose={() => setOpen(false)}
  title="Feedback"
  keepMounted
  afterOpenChange={(isOpen) => console.log(isOpen)}
>
  <Input label="Message" />
</Modal>`}
        >
          <DraftModal />
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable
          of="Modal"
          props={[
            { name: "children", type: "ReactNode", default: "-", description: "Modal content" },
          ]}
        />
      </Section>
    </div>
  );
};

export default ModalDocs;
