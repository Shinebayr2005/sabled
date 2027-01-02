import { confirm, message, Button } from "sabled";
import { Callout, Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

const ConfirmPlay = (props: Record<string, unknown>) => (
  <Button
    onClick={() =>
      confirm({
        title: "Delete this file?",
        content: "It will be moved to the trash.",
        ...props,
      })
    }
  >
    Open confirm
  </Button>
);

const ConfirmDocs = () => {
  return (
    <div>
      <Callout tone="tip" title="No provider, no state">
        <Tx
          mn={
            <>
              Дурын event handler-ээс <code className="prose-code">confirm()</code> дуудаж хариултыг
              await хийнэ. sabled цонхыг өөрөө mount хийж, хаагдахад устгана.
            </>
          }
        >
          Call <code className="prose-code">confirm()</code> from any event handler and await the
          answer. sabled mounts the dialog for you and removes it when it closes.
        </Tx>
      </Callout>

      <Section title="Playground">
        <Playground
          of="Confirm"
          call="confirm"
          component={ConfirmPlay as never}
          include={[
            "type",
            "confirmColor",
            "confirmVariant",
            "showIcon",
            "showCancel",
            "closable",
            "maskClosable",
            "confirmText",
            "cancelText",
          ]}
          fixedCode={['title: "Delete this file?"', 'content: "It will be moved to the trash."']}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          code={`confirm({
  title: 'Confirm Action',
  content: 'Are you sure you want to proceed with this action?',
  onConfirm: () => {
    console.log('User confirmed');
  },
  onCancel: () => {
    console.log('User cancelled');
  }
});`}
        >
          <Button
            color="primary"
            onClick={() =>
              confirm({
                title: "Confirm Action",
                content: "Are you sure you want to proceed with this action?",
                onConfirm: () => message.success("Confirmed!"),
                onCancel: () => message.info("Cancelled"),
              })
            }
          >
            Open Confirm Dialog
          </Button>
        </Example>
      </Section>

      <Section title="Await the answer">
        <p className="text-ink-muted mb-4">
          <Tx
            mn={
              <>
                <code>confirm()</code> promise буцаана: хэрэглэгч зөвшөөрвөл <code>true</code>,
                цуцлах, Escape дарах эсвэл цонхыг хаавал <code>false</code>.
              </>
            }
          >
            <code>confirm()</code> returns a promise: <code>true</code> when the user confirms,{" "}
            <code>false</code> when they cancel, press Escape or close the dialog.
          </Tx>
        </p>
        <Example
          code={`const ok = await confirm({ title: "Delete this file?", type: "danger" });
if (ok) deleteFile();`}
        >
          <Button
            color="danger"
            onClick={async () => {
              const ok = await confirm({
                title: "Delete this file?",
                content: "It will be moved to the trash.",
                type: "danger",
              });
              message.info(ok ? "Deleted" : "Kept");
            }}
          >
            Delete file
          </Button>
        </Example>
      </Section>

      <Section title="Async confirm">
        <p className="text-ink-muted mb-4">
          <Tx
            mn={
              <>
                <code>onConfirm</code>-оос promise буцаа: батлах товч spinner харуулж, promise
                дуустал цонх нээлттэй байна. Reject болбол хэрэглэгч дахин оролдох эсвэл цуцлахын
                тулд цонх нээлттэй үлдэнэ.
              </>
            }
          >
            Return a promise from <code>onConfirm</code>: the confirm button shows a spinner and the
            dialog stays open until it settles. If it rejects, the dialog stays open so the user can
            retry or cancel.
          </Tx>
        </p>
        <Example
          code={`confirm({
  title: "Publish changes?",
  onConfirm: () => api.publish(), // spinner until it resolves
});`}
        >
          <Button
            color="primary"
            onClick={() =>
              confirm({
                title: "Publish changes?",
                content: "This takes about two seconds.",
                onConfirm: () => new Promise((resolve) => setTimeout(resolve, 2000)),
              }).then((ok) => ok && message.success("Published"))
            }
          >
            Publish
          </Button>
        </Example>
      </Section>

      <Section title="Types, buttons and icon">
        <Example
          className="flex flex-wrap gap-4"
          code={`confirm({ title: "Turn on sync?", type: "info" });
confirm({ title: "Leave without saving?", type: "warning", showIcon: false });

confirm({
  title: "Delete Account",
  content: "This will permanently delete your account.",
  type: "danger",
  icon: <TrashIcon />,
  confirmText: "Delete Account",
  cancelText: "Keep it",
  cancelVariant: "outlined",
  onConfirm: () => message.success("Account deleted"),
  onCancel: () => message.info("Account deletion cancelled"),
});`}
        >
          <Button
            variant="outlined"
            onClick={() =>
              confirm({
                title: "Turn on sync?",
                content: "Your files will be the same on every device.",
                type: "info",
              })
            }
          >
            Info
          </Button>
          <Button
            variant="outlined"
            onClick={() =>
              confirm({
                title: "Leave without saving?",
                content: "Your changes will be lost.",
                type: "warning",
              })
            }
          >
            Warning
          </Button>
          <Button
            variant="outlined"
            onClick={() =>
              confirm({
                title: "Leave without saving?",
                content: "Your changes will be lost.",
                type: "warning",
                showIcon: false,
              })
            }
          >
            No icon
          </Button>
          <Button
            color="danger"
            onClick={() =>
              confirm({
                title: "Delete Account",
                content:
                  "This will permanently delete your account and all associated data. This action cannot be undone.",
                type: "danger",
                icon: (
                  <svg
                    className="size-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M5 7l1 12a2 2 0 002 2h8a2 2 0 002-2l1-12M10 11v6m4-6v6M9 7V4h6v3M4 7h16" />
                  </svg>
                ),
                confirmText: "Delete Account",
                cancelText: "Keep it",
                cancelVariant: "outlined",
                onConfirm: () => {
                  message.success("Account deleted");
                },
                onCancel: () => {
                  message.info("Account deletion cancelled");
                },
              })
            }
          >
            Delete Account
          </Button>
        </Example>
      </Section>

      <Section title="API Reference">
        <PropTable of="Confirm" />
      </Section>
    </div>
  );
};

export default ConfirmDocs;
