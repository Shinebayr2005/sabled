import { useState } from "react";
import { ContextMenu } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const ContextMenuDocs = () => {
  const [last, setLast] = useState("—");
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Талбай дээр баруун товч дарна (эсвэл удаан дарна). Keyboard-оор focus хийгээд
                Shift+F10 эсвэл Menu товч дарна.
              </>
            }
          >
            Right-click (or long-press) the area. With the keyboard, focus it and press Shift+F10 or
            the Menu key.
          </Tx>
        </p>
        <Example
          playground="ContextMenu"
          className="w-full"
          code={`<ContextMenu items={items} onAction={(key) => …}>\n  <div tabIndex={0}>Right-click here</div>\n</ContextMenu>`}
        >
          {(previewProps) => (
            <>
              <div className="flex w-full flex-col gap-2">
                <ContextMenu
                  onAction={setLast}
                  items={[
                    { key: "cut", label: "Cut", shortcut: "Ctrl X" },
                    { key: "copy", label: "Copy", shortcut: "Ctrl C" },
                    { key: "paste", label: "Paste", shortcut: "Ctrl V" },
                    { type: "divider" },
                    { key: "rename", label: "Rename…" },
                    { key: "delete", label: "Delete", color: "danger" },
                  ]}
                  {...previewProps}
                >
                  <div
                    tabIndex={0}
                    className="flex h-40 w-full items-center justify-center rounded-xl border-2 border-dashed border-line text-sm text-ink-muted outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Right-click here
                  </div>
                </ContextMenu>
                <span className="text-sm text-ink-muted">Last action: {last}</span>
              </div>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="ContextMenu" />
      </Section>
    </div>
  );
};

export default ContextMenuDocs;
