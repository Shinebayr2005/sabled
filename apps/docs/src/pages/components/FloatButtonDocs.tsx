import { BackTop, FloatButton, FloatButtonGroup } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const Chat = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden
  >
    <path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12z" />
  </svg>
);
const Help = () => <span className="text-lg font-semibold">?</span>;

/** Demos sit in a box; `position: absolute` keeps them inside it instead of the page corner. */
const frame = "relative h-56 w-full overflow-hidden [&_.fixed]:absolute";

const FloatButtonDocs = () => (
  <div>
    <Section title="Basic Usage">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx mn={<>Цонхны (энд бол хайрцгийн) нэг буланд хөвнө.</>}>
          Floats in a corner of the window (here, of the box).
        </Tx>
      </p>
      <Example
        playground="FloatButton"
        className={frame}
        code={`<FloatButton icon={<ChatIcon />} aria-label="Chat, 3 unread" badge={3} />
<FloatButton icon={<HelpIcon />} aria-label="Help" color="default" position="bottom-start" />`}
      >
        {(previewProps) => (
          <>
            <FloatButton icon={<Chat />} aria-label="Chat, 3 unread" badge={3} {...previewProps} />
            <FloatButton
              icon={<Help />}
              aria-label="Help"
              color="default"
              position="bottom-start"
            />
          </>
        )}
      </Example>
    </Section>
    <Section title="Shapes">
      <Example
        className={frame}
        code={`<FloatButton extended icon={<ChatIcon />} description="Ask us" />
<FloatButton shape="square" icon={<HelpIcon />} description="Help" position="top-end" />`}
      >
        <FloatButton extended icon={<Chat />} description="Ask us" />
        <FloatButton
          shape="square"
          color="default"
          icon={<Help />}
          description="Help"
          position="top-end"
        />
      </Example>
    </Section>
    <Section title="Group">
      <Example
        className={frame}
        code={`<FloatButtonGroup trigger>
  <FloatButton icon={<ChatIcon />} aria-label="Chat" color="default" />
  <FloatButton icon={<HelpIcon />} aria-label="Help" color="default" />
</FloatButtonGroup>`}
      >
        <FloatButtonGroup trigger>
          <FloatButton icon={<Chat />} aria-label="Chat" color="default" />
          <FloatButton icon={<Help />} aria-label="Help" color="default" />
        </FloatButtonGroup>
      </Example>
    </Section>
    <Section title="Back to top">
      <p className="mb-4 text-sm text-ink-muted">
        <Tx
          mn={
            <>
              Хуудас <code>visibilityHeight</code>-ээс (анхдагч 400px) цааш гүйлгэгдэхэд{" "}
              <code>BackTop</code> гарч ирнэ. Харахын тулд энэ хуудсыг доош гүйлгээрэй.
            </>
          }
        >
          <code>BackTop</code> appears after the page scrolls past <code>visibilityHeight</code>{" "}
          (400px by default). Scroll this page down to see it.
        </Tx>
      </p>
      <BackTop offset={[24, 88]} />
      <Example code={`<BackTop />`}>
        <span className="text-sm text-ink-muted">Rendered at the bottom right of this page.</span>
      </Example>
    </Section>
    <Section title="API Reference">
      <PropTable of="FloatButton" />
      <PropTable of="FloatButtonGroup" />
      <PropTable of="BackTop" />
    </Section>
  </div>
);

export default FloatButtonDocs;
