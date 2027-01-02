import { message, Button } from "sabled";
import { Callout, Example, PropTable, Section, SubSection } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";

const MessagePlay = (props: Record<string, unknown>) => (
  <Button onClick={() => message(props)}>Show message</Button>
);

const MessageDocs = () => {
  return (
    <div>
      <Callout tone="tip" title="No provider, no state">
        <Tx
          mn={
            <>
              <code className="prose-code">message</code>-ийг import хийгээд дурын event handler-ээс
              дуудна. Mount хийх, тохируулах юу ч байхгүй.
            </>
          }
        >
          Import <code className="prose-code">message</code> and call it from any event handler.
          There is nothing to mount or configure.
        </Tx>
      </Callout>

      <Section title="Playground">
        <Playground
          of="Message"
          call="message"
          component={MessagePlay as never}
          include={[
            "type",
            "text",
            "variant",
            "position",
            "size",
            "radius",
            "showProgress",
            "closable",
          ]}
          initial={{ type: "success", text: "Changes saved" }}
        />
      </Section>

      <Section title="Basic Usage">
        <Example
          className="flex flex-wrap gap-4"
          code={`// Simple string messages
message.success('Operation successful!');
message.error('Something went wrong!');
message.info('Here is some information');
message.warning('Please be careful!');`}
        >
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
        </Example>
      </Section>

      <Section title="Loading and promises">
        <p className="text-ink-muted mb-4">
          <Tx
            mn={
              <>
                <code>message.promise()</code> promise ажиллах хооронд ачаалж буй мессеж харуулж,
                амжилт эсвэл алдааны мессеж болгоно. Ижил promise буцаадаг тул await хийсээр болно.
                Гараар удирдах бол <code>message.loading()</code>-ийн id-г хадгалаад{" "}
                <code>message.update()</code> дуудна.
              </>
            }
          >
            <code>message.promise()</code> shows a loading message while the promise runs and turns
            it into a success or error message. It returns the same promise, so you can still await
            it. For manual control, keep the id from <code>message.loading()</code> and call{" "}
            <code>message.update()</code>.
          </Tx>
        </p>
        <Example
          className="flex flex-wrap gap-3"
          code={`await message.promise(saveItems(), {
  loading: "Saving…",
  success: (n) => "Saved " + n + " items",
  error: (e) => "Failed: " + e.message,
});

const id = message.loading("Uploading…");
message.update(id, { type: "success", text: "Uploaded" });`}
        >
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
            variant="outlined"
            onClick={() => {
              const id = message.loading("Uploading…");
              setTimeout(() => message.update(id, { type: "success", text: "Uploaded" }), 1500);
            }}
          >
            loading + update
          </Button>
        </Example>
      </Section>

      <Section title="Variants">
        <Example
          className="flex flex-wrap gap-4"
          code={`message.error({ text: "Critical error!", variant: "solid" }); // loud
message.info({ text: "Auto-saved", variant: "minimal" }); // quiet
message.warning({ text: "Review required", variant: "outlined" });
message.success({ text: "Connected", variant: "ghost" });`}
        >
          {(["default", "solid", "minimal", "outlined", "ghost"] as const).map((variant) => (
            <Button
              key={variant}
              variant="outlined"
              onClick={() => message.success({ text: `${variant} variant`, variant })}
            >
              {variant}
            </Button>
          ))}
        </Example>
      </Section>

      <Section title="Description, action and time">
        <Example
          className="flex flex-wrap gap-4"
          code={`message.success({ text: "File uploaded", description: "It is being processed now." });

message.success({
  text: "Item deleted",
  action: { label: "Undo", onClick: () => message.info("Action undone!") },
});

// a bar shows the time left; the pointer stops the clock
message.info({ text: "Hover to pause", duration: 5000, showProgress: true, pauseOnHover: true });

// stays until closed
message.info({ text: "New version available", persistent: true });`}
        >
          <Button
            variant="outlined"
            onClick={() =>
              message.success({ text: "File uploaded", description: "It is being processed now." })
            }
          >
            Description
          </Button>
          <Button
            variant="outlined"
            onClick={() =>
              message.success({
                text: "Item deleted",
                action: { label: "Undo", onClick: () => message.info("Action undone!") },
              })
            }
          >
            Action
          </Button>
          <Button
            variant="outlined"
            onClick={() =>
              message.info({
                text: "Hover to pause",
                duration: 5000,
                showProgress: true,
                pauseOnHover: true,
              })
            }
          >
            Time left
          </Button>
          <Button
            variant="outlined"
            onClick={() => message.info({ text: "New version available", persistent: true })}
          >
            Stays until closed
          </Button>
        </Example>
      </Section>

      <Section title="Stacked">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                <code>stack: true</code>-тэй үед хамгийн шинэ мессеж урд, хуучнууд нь ард нь
                цухуйна; дэлгэхийн тулд stack дээр hover эсвэл focus хийнэ. Бүгдэд нь{" "}
                <code>message.config({"{ stack: true }"})</code>-ээр асаана.
              </>
            }
          >
            With <code>stack: true</code> the newest message sits in front and older ones peek out
            behind it; hover or focus the stack to fan it out. Turn it on for everything with{" "}
            <code>message.config({"{ stack: true }"})</code>.
          </Tx>
        </p>
        <Example
          code={`message.success({ text: "Saved", stack: true, position: "bottom-right" });`}
        >
          <Button
            onClick={() => {
              const texts = [
                "Draft saved",
                "Photo uploaded",
                "Invite sent to Bat",
                "Report exported",
              ];
              texts.forEach((text, i) =>
                setTimeout(
                  () =>
                    message.success({
                      text,
                      stack: true,
                      position: "bottom-right",
                      duration: 6000,
                    }),
                  i * 250,
                ),
              );
            }}
          >
            Send four messages
          </Button>
        </Example>
      </Section>
      <Section title="Positions">
        <Example
          className="flex flex-wrap gap-4"
          code={`message.info({ text: 'Top right', position: 'top-right' });
message.info({ text: 'Top left', position: 'top-left' });
message.info({ text: 'Bottom right', position: 'bottom-right' });
message.info({ text: 'Bottom left', position: 'bottom-left' });
message.info({ text: 'Top center', position: 'top' });
message.info({ text: 'Bottom center', position: 'bottom' });`}
        >
          {(["top-right", "top-left", "bottom-right", "bottom-left", "top", "bottom"] as const).map(
            (position) => (
              <Button
                key={position}
                variant="outlined"
                size="sm"
                onClick={() => message.info({ text: `Position: ${position}`, position })}
              >
                {position}
              </Button>
            ),
          )}
        </Example>
      </Section>

      <Section title="API Reference">
        <SubSection title="Methods">
          <div className="space-y-2 mb-4">
            <p>
              <code className="bg-sunken px-2 py-0.5 rounded">message.success(options)</code> - Show
              success message
            </p>
            <p>
              <code className="bg-sunken px-2 py-0.5 rounded">message.error(options)</code> - Show
              error message
            </p>
            <p>
              <code className="bg-sunken px-2 py-0.5 rounded">message.info(options)</code> - Show
              info message
            </p>
            <p>
              <code className="bg-sunken px-2 py-0.5 rounded">message.warning(options)</code> - Show
              warning message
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
