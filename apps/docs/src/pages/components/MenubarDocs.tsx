import { useState } from "react";
import { Menubar } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const MenubarDocs = () => {
  const [last, setLast] = useState("—");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Зүүн/Баруун цэсүүд хооронд шилжинэ (нэг нь нээлттэй үед ч), Доош эсвэл Enter нээж,
                цэс нээлттэй үед hover сольж харуулна.
              </>
            }
          >
            Left/Right move between menus (also while one is open), Down or Enter opens, hover
            switches once a menu is open.
          </Tx>
        </p>
        <Example
          playground="Menubar"
          code={`<Menubar menus={[{ key: "file", label: "File", items: [...] }, …]} onAction={(menu, item) => …} />`}
        >
          {(previewProps) => (
            <>
              <div className="flex flex-col gap-2">
                <Menubar
                  onAction={(m, i) => setLast(`${m} → ${i}`)}
                  menus={[
                    {
                      key: "file",
                      label: "File",
                      items: [
                        { key: "new", label: "New file", shortcut: "Ctrl N" },
                        { key: "open", label: "Open…", shortcut: "Ctrl O" },
                        { type: "divider" },
                        { key: "save", label: "Save", shortcut: "Ctrl S" },
                      ],
                    },
                    {
                      key: "edit",
                      label: "Edit",
                      items: [
                        { key: "undo", label: "Undo", shortcut: "Ctrl Z" },
                        { key: "redo", label: "Redo", shortcut: "Ctrl Y" },
                      ],
                    },
                    {
                      key: "view",
                      label: "View",
                      items: [
                        { key: "zoom-in", label: "Zoom in" },
                        { key: "zoom-out", label: "Zoom out" },
                      ],
                    },
                    {
                      key: "help",
                      label: "Help",
                      items: [{ key: "docs", label: "Documentation" }],
                      disabled: true,
                    },
                  ]}
                  {...previewProps}
                />
                <span className="text-sm text-ink-muted">Last action: {last}</span>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Menubar" />
      </Section>
    </div>
  );
};

export default MenubarDocs;
