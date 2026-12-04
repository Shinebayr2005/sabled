import { message, Button } from "sabled";
import { CodeBlock, DemoBox, PropTable, Section, SubSection } from "../../components/DocComponents";

const MessageDocs = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Message</h1>
        <p className="text-xl text-gray-600">
          Toast notifications for displaying feedback messages to users.
        </p>
      </div>

      <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-8">
        <p className="text-green-800">
          <strong>✨ Zero Setup Required!</strong> Just import and call Message methods directly. No
          providers or configuration needed.
        </p>
      </div>

      <Section title="Import">
        <CodeBlock code={`import { message } from 'sabled';`} />
      </Section>

      <Section title="Basic Usage">
        <DemoBox className="flex flex-wrap gap-4">
          <Button color="success" onClick={() => message.success("Operation successful!")}>
            Success
          </Button>
          <Button color="danger" onClick={() => message.error("Something went wrong!")}>
            Error
          </Button>
          <Button color="primary" onClick={() => message.info("Here is some information")}>
            Info
          </Button>
          <Button color="warning" onClick={() => message.warning("Please be careful!")}>
            Warning
          </Button>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`// Simple string messages
message.success('Operation successful!');
message.error('Something went wrong!');
message.info('Here is some information');
message.warning('Please be careful!');`}
          />
        </div>
      </Section>

      <Section title="Loading and promises">
        <p className="text-gray-600 mb-4">
          <code>message.promise()</code> shows a loading message while the promise runs and turns it
          into a success or error message. It returns the same promise, so you can still await it.
          For manual control, keep the id from <code>message.loading()</code> and call{" "}
          <code>message.update()</code>.
        </p>
        <DemoBox className="flex flex-wrap gap-3">
          <Button
            color="primary"
            onClick={() =>
              message
                .promise(new Promise<number>((resolve) => setTimeout(() => resolve(12), 1500)), {
                  loading: "Saving…",
                  success: (n) => "Saved " + n + " items",
                  error: "Could not save",
                })
                .catch(() => {})
            }
          >
            Promise (success)
          </Button>
          <Button
            color="danger"
            variant="flat"
            onClick={() =>
              message
                .promise(
                  new Promise((_, reject) => setTimeout(() => reject(new Error("Network")), 1500)),
                  {
                    loading: "Saving…",
                    success: "Saved",
                    error: (e) => "Failed: " + (e as Error).message,
                  },
                )
                .catch(() => {})
            }
          >
            Promise (error)
          </Button>
          <Button
            variant="bordered"
            onClick={() => {
              const id = message.loading("Uploading…");
              setTimeout(() => message.update(id, { type: "success", text: "Uploaded" }), 1500);
            }}
          >
            loading + update
          </Button>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`await message.promise(saveItems(), {
  loading: "Saving…",
  success: (n) => "Saved " + n + " items",
  error: (e) => "Failed: " + e.message,
});

const id = message.loading("Uploading…");
message.update(id, { type: "success", text: "Uploaded" });`}
          />
        </div>
      </Section>

      <Section title="Variants">
        <p className="text-gray-600 mb-4">
          Messages support 5 different visual variants to match your design needs:
        </p>
        <DemoBox className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Button
              variant="bordered"
              onClick={() => message.success({ text: "Default variant", variant: "default" })}
            >
              Default
            </Button>
            <Button
              variant="bordered"
              onClick={() => message.success({ text: "Solid variant", variant: "solid" })}
            >
              Solid
            </Button>
            <Button
              variant="bordered"
              onClick={() => message.success({ text: "Minimal variant", variant: "minimal" })}
            >
              Minimal
            </Button>
            <Button
              variant="bordered"
              onClick={() => message.success({ text: "Outlined variant", variant: "outlined" })}
            >
              Outlined
            </Button>
            <Button
              variant="bordered"
              onClick={() => message.success({ text: "Ghost variant", variant: "ghost" })}
            >
              Ghost
            </Button>
          </div>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`// Solid - Bold, high contrast for critical messages
message.error({ text: 'Critical error!', variant: 'solid' });

// Minimal - Subtle, low visual impact
message.info({ text: 'Auto-saved', variant: 'minimal' });

// Outlined - Clean, professional border design
message.warning({ text: 'Review required', variant: 'outlined' });

// Ghost - Transparent, non-intrusive
message.success({ text: 'Connected', variant: 'ghost' });`}
          />
        </div>
      </Section>

      <Section title="With Description">
        <DemoBox>
          <Button
            color="primary"
            onClick={() =>
              message.success({
                text: "File uploaded",
                description: "Your file has been uploaded successfully and is now processing.",
              })
            }
          >
            Show with Description
          </Button>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`message.success({ 
  text: 'File uploaded', 
  description: 'Your file has been uploaded successfully and is now processing.'
});`}
          />
        </div>
      </Section>

      <Section title="With Progress Bar">
        <DemoBox>
          <Button
            color="primary"
            onClick={() =>
              message.info({
                text: "Processing...",
                showProgress: true,
                duration: 5000,
              })
            }
          >
            Show with Progress
          </Button>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`message.info({ 
  text: 'Processing...', 
  showProgress: true,
  duration: 5000
});`}
          />
        </div>
      </Section>

      <Section title="With Action Button">
        <DemoBox>
          <Button
            color="primary"
            onClick={() =>
              message.success({
                text: "Item deleted",
                action: {
                  label: "Undo",
                  onClick: () => message.info("Action undone!"),
                },
              })
            }
          >
            Show with Action
          </Button>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`message.success({ 
  text: 'Item deleted', 
  action: {
    label: 'Undo',
    onClick: () => message.info('Action undone!')
  }
});`}
          />
        </div>
      </Section>

      <Section title="Positions">
        <DemoBox className="flex flex-wrap gap-4">
          {(["top-right", "top-left", "bottom-right", "bottom-left", "top", "bottom"] as const).map(
            (position) => (
              <Button
                key={position}
                variant="bordered"
                size="sm"
                onClick={() => message.info({ text: `Position: ${position}`, position })}
              >
                {position}
              </Button>
            ),
          )}
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`message.info({ text: 'Top right', position: 'top-right' });
message.info({ text: 'Top left', position: 'top-left' });
message.info({ text: 'Bottom right', position: 'bottom-right' });
message.info({ text: 'Bottom left', position: 'bottom-left' });
message.info({ text: 'Top center', position: 'top' });
message.info({ text: 'Bottom center', position: 'bottom' });`}
          />
        </div>
      </Section>

      <Section title="Pause on Hover">
        <DemoBox>
          <Button
            color="primary"
            onClick={() =>
              message.info({
                text: "Hover over me to pause!",
                pauseOnHover: true,
                showProgress: true,
                duration: 5000,
              })
            }
          >
            Show Pausable Message
          </Button>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`message.info({ 
  text: 'Hover over me to pause!', 
  pauseOnHover: true,
  showProgress: true
});`}
          />
        </div>
      </Section>

      <Section title="Persistent Message">
        <DemoBox>
          <Button
            color="primary"
            onClick={() =>
              message.info({
                text: "This message stays until closed",
                persistent: true,
              })
            }
          >
            Show Persistent Message
          </Button>
        </DemoBox>
        <div className="mt-4">
          <CodeBlock
            code={`message.info({ 
  text: 'This message stays until closed', 
  persistent: true
});`}
          />
        </div>
      </Section>

      <Section title="API Reference">
        <SubSection title="Methods">
          <div className="space-y-2 mb-4">
            <p>
              <code className="bg-gray-100 px-2 py-0.5 rounded">message.success(options)</code> -
              Show success message
            </p>
            <p>
              <code className="bg-gray-100 px-2 py-0.5 rounded">message.error(options)</code> - Show
              error message
            </p>
            <p>
              <code className="bg-gray-100 px-2 py-0.5 rounded">message.info(options)</code> - Show
              info message
            </p>
            <p>
              <code className="bg-gray-100 px-2 py-0.5 rounded">message.warning(options)</code> -
              Show warning message
            </p>
          </div>
        </SubSection>

        <PropTable
          props={[
            { name: "text", type: "string", default: "-", description: "Main message text" },
            {
              name: "description",
              type: "string",
              default: "-",
              description: "Additional description text",
            },
            {
              name: "variant",
              type: '"default" | "solid" | "minimal" | "outlined" | "ghost"',
              default: '"default"',
              description: "Visual variant style",
            },
            {
              name: "duration",
              type: "number",
              default: "4000",
              description: "Duration in milliseconds",
            },
            {
              name: "position",
              type: '"top-right" | "top-left" | "bottom-right" | "bottom-left" | "top" | "bottom"',
              default: '"top-right"',
              description: "Position on screen",
            },
            {
              name: "closable",
              type: "boolean",
              default: "true",
              description: "Show close button",
            },
            {
              name: "showProgress",
              type: "boolean",
              default: "false",
              description: "Show progress bar",
            },
            {
              name: "pauseOnHover",
              type: "boolean",
              default: "true",
              description: "Pause timer on hover",
            },
            {
              name: "persistent",
              type: "boolean",
              default: "false",
              description: "Keep message until manually closed",
            },
            {
              name: "action",
              type: "{ label: string, onClick: () => void }",
              default: "-",
              description: "Action button configuration",
            },
          ]}
        />
      </Section>
    </div>
  );
};

export default MessageDocs;
