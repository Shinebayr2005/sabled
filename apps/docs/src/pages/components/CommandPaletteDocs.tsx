import { useRef, useState } from "react";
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
      shortcut: "alt+n",
      icon: <span className="flex size-4">{I.folder}</span>,
    },
    {
      key: "invite",
      label: "Invite teammate",
      group: "Create",
      description: "Send an email invite",
      shortcut: "alt+i",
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
      shortcut: "alt+t",
      icon: <span className="flex size-4">{I.gear}</span>,
    },
  ];
  const area = useRef<HTMLDivElement>(null);
  const [areaLast, setAreaLast] = useState("—");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Хуудасны хаана ч <code>hotkey</code>-оор нээгдэнэ (анхдагч ⌘K / Ctrl+K; энд docs-ийн
                хайлттай давхцахгүйн тулд Ctrl+J). Команд бүрийн <code>shortcut</code> palette-ийг
                нээлгүйгээр тухайн командыг ажиллуулна: Alt+N, Alt+I, Alt+T-г оролдоод үзээрэй.
                Товчлолууд гарны физик товчоор таардаг тул монгол гар дээр ч ажиллана. Түлхүүр үгс ч
                таарна: “dark”.
              </>
            }
          >
            Opens with <code>hotkey</code> anywhere on the page (⌘K / Ctrl+K by default; Ctrl+J
            here, so it doesn't clash with the docs search). A command's <code>shortcut</code> runs
            it without opening the palette: try Alt+N, Alt+I or Alt+T. Shortcuts match the physical
            key, so they work on any keyboard layout. Keywords match too: try “dark”.
          </Tx>
        </p>
        <Example
          playground="CommandPalette"
          code={`<CommandPalette open={open} onOpenChange={setOpen} commands={commands} onSelect={(c) => …} hotkey="mod+j" />`}
        >
          {(previewProps) => (
            <>
              <div className="flex flex-wrap items-center gap-3">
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
                  {...previewProps}
                />
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="Shortcuts in one area">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                <code>shortcutScope</code> нь товчлолуудыг зөвхөн тухайн хэсэг дотор focus байх үед
                ажиллуулна, ж.нь editor эсвэл самбар. Ctrl, ⌘, Alt-гүй ганц товч (“?” гэх мэт) input
                дээр бичиж байхад хэзээ ч ажиллахгүй.
              </>
            }
          >
            <code>shortcutScope</code> limits the shortcuts to focus inside an element, such as an
            editor or a panel. Plain keys (like “?”) never fire while you type in a text field.
          </Tx>
        </p>
        <Example
          code={`const area = useRef<HTMLDivElement>(null);

<div ref={area} tabIndex={-1}>…</div>
<CommandPalette
  shortcutScope={area}
  hotkey="?"
  commands={[
    { key: "bold", label: "Bold", shortcut: "mod+b" },
    { key: "save", label: "Save", shortcut: "mod+s" },
  ]}
/>`}
        >
          <div className="flex w-full flex-col gap-3">
            <div
              ref={area}
              role="region"
              aria-label="Editor area"
              tabIndex={0}
              className="rounded-xl border border-dashed border-line p-4 text-sm text-ink-muted outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Tx mn="Энд дарж focus хийгээд ? (palette), Ctrl+B, Ctrl+S дарна уу.">
                Click here, then press ? (palette), Ctrl+B or Ctrl+S.
              </Tx>
              <span className="mt-2 block">Last: {areaLast}</span>
            </div>
            <CommandPalette
              shortcutScope={area}
              hotkey="?"
              commands={[
                { key: "bold", label: "Bold", shortcut: "mod+b" },
                { key: "save", label: "Save", shortcut: "mod+s" },
              ]}
              onSelect={(c) => setAreaLast(c.label)}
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
