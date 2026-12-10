import { Button, notification } from "sabled";
import type { NotificationPlacement } from "sabled";
import { Callout, Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

const placements: NotificationPlacement[] = [
  "top-left",
  "top",
  "top-right",
  "bottom-left",
  "bottom",
  "bottom-right",
];

const deploy = () => {
  notification.info({
    key: "deploy",
    title: "Deploying…",
    description: "Building sabled-docs from main.",
    duration: 0,
    closable: false,
  });
  setTimeout(
    () =>
      notification.success({
        key: "deploy",
        title: "Deployed",
        description: "sabled-docs is live.",
      }),
    2000,
  );
};

const NotificationPlay = (props: Record<string, unknown>) => (
  <Button onClick={() => notification(props as { title: string })}>Show notification</Button>
);

const NotificationDocs = () => (
  <div>
    <Callout tone="tip" title="No provider, no state">
      <Tx
        mn={
          <>
            <code className="prose-code">notification</code>-ийг import хийгээд дурын event
            handler-ээс дуудна. Анхны дуудлага мэдэгдлийн хэсгийг хуудсанд өөрөө нэмнэ.
          </>
        }
      >
        Import <code className="prose-code">notification</code> and call it from any event handler.
        The first call adds the notification area to the page for you.
      </Tx>
    </Callout>

    <Section title="Playground">
      <Playground
        of="Notification"
        call="notification"
        component={NotificationPlay as never}
        include={[]}
        extraControls={[
          { name: "type", kind: "enum", options: ["info", "success", "warning", "error"] },
          { name: "title", kind: "text" },
          { name: "description", kind: "text" },
          { name: "placement", kind: "enum", options: placements, fallback: "top-right" },
          { name: "closable", kind: "boolean", fallback: true },
        ]}
        initial={{
          type: "success",
          title: "Payment received",
          description: "Invoice #1042 is paid.",
        }}
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        className="flex flex-wrap gap-3"
        code={`notification.info("New comment", "Grace replied to your review.");
notification.success("Payment received", "Invoice #1042 is paid.");
notification.warning("Storage almost full", "You've used 9.4 GB of 10 GB.");
notification.error("Sync failed", "We'll try again in a minute.");`}
      >
        <Button
          variant="flat"
          onClick={() => notification.info("New comment", "Grace replied to your review.")}
        >
          Info
        </Button>
        <Button
          variant="flat"
          color="success"
          onClick={() => notification.success("Payment received", "Invoice #1042 is paid.")}
        >
          Success
        </Button>
        <Button
          variant="flat"
          color="warning"
          onClick={() =>
            notification.warning("Storage almost full", "You've used 9.4 GB of 10 GB.")
          }
        >
          Warning
        </Button>
        <Button
          variant="flat"
          color="danger"
          onClick={() => notification.error("Sync failed", "We'll try again in a minute.")}
        >
          Error
        </Button>
      </Example>
      <Callout title="Notification or message?">
        <Tx
          mn={
            <>
              <code>message()</code> нь хурдан баталгаажуулалтад зориулсан нэг мөр toast.
              Notification гарчиг, тайлбар, үйлдлүүдтэй бөгөөд арай удаан байна: хүмүүс уншиж эсвэл
              хариу үйлдэл хийх зүйлд ашигла.
            </>
          }
        >
          <code>message()</code> is a one-line toast for quick confirmations. A notification has a
          title, a description and actions, and stays a little longer: use it for things people may
          want to read or act on.
        </Tx>
      </Callout>
    </Section>

    <Section title="With an action">
      <Example
        code={`const key = notification.open({
  title: "File deleted",
  description: "report-q3.pdf was moved to the bin.",
  duration: 8000,
  action: (
    <Button size="sm" variant="flat" onClick={() => notification.close(key)}>
      Undo
    </Button>
  ),
});`}
      >
        <Button
          variant="outlined"
          onClick={() => {
            const key = notification.open({
              title: "File deleted",
              description: "report-q3.pdf was moved to the bin.",
              duration: 8000,
              action: (
                <Button size="sm" variant="flat" onClick={() => notification.close(key)}>
                  Undo
                </Button>
              ),
            });
          }}
        >
          Delete file
        </Button>
      </Example>
    </Section>

    <Section title="Update in place">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Notification-ийг <code>key</code>-тэй нээгээд, ижил key-тэй өөрийг нээвэл хоёр дахь
              card нэмэлгүйгээр агуулгыг нь солино. <code>duration: 0</code> шинэчлэгдэх эсвэл
              хаагдах хүртэл байлгана.
            </>
          }
        >
          Open a notification with a <code>key</code>, then open another with the same key to
          replace its content without adding a second card. <code>duration: 0</code> keeps it until
          it's updated or closed.
        </Tx>
      </p>
      <Example
        code={`notification.info({ key: "deploy", title: "Deploying…", duration: 0, closable: false });

await deploySite();
notification.success({ key: "deploy", title: "Deployed", description: "sabled-docs is live." });`}
      >
        <Button onClick={deploy}>Deploy</Button>
      </Example>
    </Section>

    <Section title="Placement">
      <Example
        className="flex flex-wrap gap-3"
        code={`notification.info({ title: "Top left", placement: "top-left" });

// or change the default for every notification
notification.config({ placement: "bottom-right", duration: 6000, maxCount: 3 });`}
      >
        {placements.map((p) => (
          <Button
            key={p}
            variant="flat"
            onClick={() => notification.info({ title: `Opened ${p}`, placement: p })}
          >
            {p}
          </Button>
        ))}
        <Button variant="ghost" onClick={() => notification.closeAll()}>
          Close all
        </Button>
      </Example>
    </Section>

    <Section title="Accessibility">
      <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-ink-muted">
        <li>
          <Tx
            mn={
              <>
                Алдаа тэр даруй зарлагдана (<code>role="alert"</code>); бусад төрөл эелдгээр ({" "}
                <code>role="status"</code>).
              </>
            }
          >
            Errors are announced right away (<code>role="alert"</code>); other types politely (
            <code>role="status"</code>).
          </Tx>
        </li>
        <li>
          <Tx
            mn={
              <>
                Заагч card дээр эсвэл focus дотор нь байх үед тоолуур зогсдог тул үйлдлүүд хүрэх
                боломжтой хэвээр.
              </>
            }
          >
            The countdown pauses while the pointer is over a card or focus is inside it, so actions
            stay reachable.
          </Tx>
        </li>
        <li>
          <Tx mn={<>Систем хөдөлгөөнийг зөвшөөрсөн үед л card-ууд гулсаж орж ирнэ.</>}>
            Cards slide in only when the system allows motion.
          </Tx>
        </li>
      </ul>
    </Section>

    <Section title="API Reference">
      <div className="space-y-1.5 text-sm leading-relaxed text-ink-muted">
        <p>
          <code>notification.open(options)</code> (or <code>notification(options)</code>) returns
          the key.
        </p>
        <p>
          <code>notification.info / success / warning / error(title, description?)</code>, or pass
          options instead of a title.
        </p>
        <p>
          <code>notification.close(key)</code>, <code>notification.closeAll()</code>
        </p>
        <p>
          <code>notification.config({"{ placement, duration, maxCount }"})</code> changes the
          defaults (<code>"top-right"</code>, <code>4500</code>, <code>5</code>).
        </p>
      </div>
      <PropTable
        props={[
          { name: "title", type: "ReactNode", required: true, description: "The headline." },
          { name: "description", type: "ReactNode", description: "Text under the title." },
          {
            name: "type",
            type: '"info" | "success" | "warning" | "error"',
            default: '"info"',
            description: "Sets the icon and how urgently screen readers announce it.",
          },
          {
            name: "key",
            type: "string",
            description: "Reuse a key to update a notification in place.",
          },
          {
            name: "duration",
            type: "number",
            default: "4500",
            description:
              "Milliseconds before it closes; `0` keeps it open. Pauses on hover and focus.",
          },
          {
            name: "placement",
            type: '"top-right" | "top-left" | "bottom-right" | "bottom-left" | "top" | "bottom"',
            default: '"top-right"',
            description: "Corner or edge of the screen.",
          },
          { name: "action", type: "ReactNode", description: "Buttons or links under the text." },
          {
            name: "icon",
            type: "ReactNode",
            description: "Replace the type's icon; `null` hides it.",
          },
          {
            name: "closable",
            type: "boolean",
            default: "true",
            description: "Show the close button.",
          },
          { name: "onClose", type: "() => void", description: "Called when it starts to close." },
          { name: "className", type: "string", description: "Classes for the card." },
        ]}
      />
    </Section>
  </div>
);

export default NotificationDocs;
