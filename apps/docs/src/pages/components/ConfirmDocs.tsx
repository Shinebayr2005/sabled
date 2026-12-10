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

      <Section title="Types">
        <p className="text-ink-muted mb-4">
          <Tx mn={<>Confirm цонх тохирох дүрс, өнгөтэй өөр өөр төрлүүдийг дэмждэг:</>}>
            Confirm dialogs support different types with appropriate icons and colors:
          </Tx>
        </p>
        <Example
          className="flex flex-wrap gap-4"
          code={`// Danger type with customized buttons
confirm({
  title: 'Delete Item',
  content: 'Are you sure you want to delete this item?',
  type: 'danger',
  confirmText: 'Delete',
  confirmColor: 'danger',
  onConfirm: () => {
    // Handle delete
  }
});`}
        >
          <Button
            variant="outlined"
            onClick={() =>
              confirm({
                title: "Information",
                content: "This is an informational confirm dialog.",
                type: "info",
                onConfirm: () => message.info("Info confirmed"),
              })
            }
          >
            Info
          </Button>
          <Button
            variant="outlined"
            onClick={() =>
              confirm({
                title: "Warning",
                content: "This action may have consequences. Please proceed with caution.",
                type: "warning",
                onConfirm: () => message.warning("Warning confirmed"),
              })
            }
          >
            Warning
          </Button>
          <Button
            color="danger"
            onClick={() =>
              confirm({
                title: "Delete Item",
                content: "Are you sure you want to delete this item? This action cannot be undone.",
                type: "danger",
                confirmText: "Delete",
                confirmColor: "danger",
                onConfirm: () => message.success("Item deleted"),
              })
            }
          >
            Danger
          </Button>
        </Example>
      </Section>

      <Section title="Customizing Buttons">
        <Example
          code={`confirm({
  title: 'Custom Buttons',
  content: 'This dialog has customized button text and styles.',
  confirmText: 'Yes, proceed',
  cancelText: 'No, go back',
  confirmColor: 'success',
  confirmVariant: 'solid',
  cancelColor: 'default',
  cancelVariant: 'outlined',
  onConfirm: () => { /* ... */ }
});`}
        >
          <Button
            color="primary"
            onClick={() =>
              confirm({
                title: "Custom Buttons",
                content: "This dialog has customized button text and styles.",
                confirmText: "Yes, proceed",
                cancelText: "No, go back",
                confirmColor: "success",
                confirmVariant: "solid",
                cancelColor: "default",
                cancelVariant: "outlined",
                onConfirm: () => message.success("Proceeded!"),
              })
            }
          >
            Custom Buttons
          </Button>
        </Example>
      </Section>

      <Section title="Custom Icon">
        <Example
          code={`<Button
  color="primary"
  onClick={() =>
    confirm({
      title: "Custom Icon",
      content: "This dialog has a custom icon.",
      icon: (
        <svg className="w-6 h-6 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ),
      onConfirm: () => message.success("Starred!"),
    })
  }
>
  With Custom Icon
</Button>`}
        >
          <Button
            color="primary"
            onClick={() =>
              confirm({
                title: "Custom Icon",
                content: "This dialog has a custom icon.",
                icon: (
                  <svg className="w-6 h-6 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ),
                onConfirm: () => message.success("Starred!"),
              })
            }
          >
            With Custom Icon
          </Button>
        </Example>
      </Section>

      <Section title="Without Icon">
        <Example
          code={`confirm({
  title: 'Simple Confirm',
  content: 'This dialog has no icon.',
  showIcon: false
});`}
        >
          <Button
            variant="outlined"
            onClick={() =>
              confirm({
                title: "Simple Confirm",
                content: "This dialog has no icon.",
                showIcon: false,
                onConfirm: () => message.success("Confirmed!"),
              })
            }
          >
            No Icon
          </Button>
        </Example>
      </Section>

      <Section title="Practical Example">
        <Example
          className="space-y-4"
          code={`const handleDeleteAccount = () => {
  confirm({
    title: 'Delete Account',
    content: 'This will permanently delete your account. This action cannot be undone.',
    type: 'danger',
    confirmText: 'Delete Account',
    confirmColor: 'danger',
    onConfirm: () => {
      // Perform delete
      message.success({
        text: 'Account deleted',
        description: 'Your account has been permanently deleted.',
        variant: 'solid'
      });
    },
    onCancel: () => {
      message.info('Account deletion cancelled');
    }
  });
};`}
        >
          <p className="text-sm text-ink-muted mb-4">
            Here's a practical example of using Confirm with Message for feedback:
          </p>
          <Button
            color="danger"
            onClick={() =>
              confirm({
                title: "Delete Account",
                content:
                  "This will permanently delete your account and all associated data. This action cannot be undone.",
                type: "danger",
                confirmText: "Delete Account",
                confirmColor: "danger",
                onConfirm: () => {
                  message.success({
                    text: "Account deleted",
                    description: "Your account has been permanently deleted.",
                    variant: "solid",
                  });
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
        <PropTable
          of="Confirm"
          props={[
            { name: "title", type: "string", default: "-", description: "Dialog title" },
            {
              name: "content",
              type: "string",
              default: "-",
              description: "Dialog message content",
            },
            {
              name: "type",
              type: '"default" | "danger" | "warning" | "info"',
              default: '"default"',
              description: "Type determines icon and styling",
            },
            {
              name: "onConfirm",
              type: "() => void",
              default: "-",
              description: "Called when user confirms",
            },
            {
              name: "onCancel",
              type: "() => void",
              default: "-",
              description: "Called when user cancels",
            },
            {
              name: "confirmText",
              type: "string",
              default: '"Confirm"',
              description: "Confirm button text",
            },
            {
              name: "cancelText",
              type: "string",
              default: '"Cancel"',
              description: "Cancel button text",
            },
            {
              name: "confirmColor",
              type: "ButtonColor",
              default: '"primary"',
              description: "Confirm button color",
            },
            {
              name: "confirmVariant",
              type: "ButtonVariant",
              default: '"solid"',
              description: "Confirm button variant",
            },
            {
              name: "cancelColor",
              type: "ButtonColor",
              default: '"default"',
              description: "Cancel button color",
            },
            {
              name: "cancelVariant",
              type: "ButtonVariant",
              default: '"flat"',
              description: "Cancel button variant",
            },
            { name: "showIcon", type: "boolean", default: "true", description: "Show type icon" },
            { name: "icon", type: "ReactNode", default: "-", description: "Custom icon element" },
            { name: "width", type: "string | number", default: "400", description: "Dialog width" },
            {
              name: "closable",
              type: "boolean",
              default: "true",
              description: "Allow closing with Escape key",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default ConfirmDocs;
