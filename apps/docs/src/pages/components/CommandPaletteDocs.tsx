import { useState } from "react";
import { Button, CommandPalette, Kbd, type Command } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { I } from "../../components/navIcons";
import { Tx } from "../../Tx";

const CommandPaletteDocs = () => {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("—");
  const commands: Command[] = [
    {
      key: "new",
      label: "New project",
      group: "Create",
      shortcut: "N",
      icon: <span className="flex size-4">{I.folder}</span>,
    },
    {
      key: "invite",
      label: "Invite teammate",
      group: "Create",
      description: "Send an email invite",
    },
    {
      key: "home",
      label: "Go to dashboard",
      group: "Navigate",
      icon: <span className="flex size-4">{I.home}</span>,
    },
    {
      key: "reports",
      label: "Go to reports",
      group: "Navigate",
      icon: <span className="flex size-4">{I.chart}</span>,
    },
    {
      key: "theme",
      label: "Toggle theme",
      group: "Preferences",
      keywords: ["dark", "light"],
      icon: <span className="flex size-4">{I.gear}</span>,
    },
  ];
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Хуудасны хаана ч ⌘K / Ctrl+K-аар нээгдэнэ (өөрчлөх эсвэл унтраахад{" "}
                <code>hotkey</code>). Түлхүүр үгс ч таарна: “dark” гэж оролдоод үзээрэй.
              </>
            }
          >
            Opens with ⌘K / Ctrl+K anywhere on the page (set <code>hotkey</code> to change or
            disable). Keywords match too: try “dark”.
          </Tx>
        </p>
        <Example
          code={`<CommandPalette open={open} onOpenChange={setOpen} commands={commands} onSelect={(c) => …} hotkey="mod+j" />`}
        >
          <div className="flex items-center gap-4">
            <Button onClick={() => setOpen(true)}>Open palette</Button>
            <span className="text-sm text-ink-muted">
              or <Kbd>Ctrl</Kbd> <Kbd>J</Kbd> · Last: {last}
            </span>
            <CommandPalette
              open={open}
              onOpenChange={setOpen}
              commands={commands}
              hotkey="mod+j"
              onSelect={(c) => setLast(c.label)}
            />
          </div>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="CommandPalette" />
      </Section>
    </div>
  );
};

export default CommandPaletteDocs;
