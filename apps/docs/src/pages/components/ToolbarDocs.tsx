import { useState } from "react";
import { Button, Toolbar, ToolbarSeparator } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const ToolbarDocs = () => {
  const [on, setOn] = useState<Record<string, boolean>>({ Bold: true });
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Бүлэг удирдлагад нэг Tab зогсоол; сум товч дотор шилжиж, Home/End үсэрнэ. Tab-аар
                орж туршаад үзээрэй.
              </>
            }
          >
            One Tab stop for a group of controls; arrow keys move inside, Home/End jump. Tab into it
            and try.
          </Tx>
        </p>
        <Example
          playground="Toolbar"
          code={`<Toolbar aria-label="Text formatting">\n  <Button …>Bold</Button>\n  <ToolbarSeparator />\n  …\n</Toolbar>`}
        >
          {(previewProps) => (
            <>
              <Toolbar
                aria-label="Text formatting"
                className="rounded-xl border border-line p-1"
                {...previewProps}
              >
                {["Bold", "Italic", "Underline"].map((k) => (
                  <Button
                    key={k}
                    size="sm"
                    variant={on[k] ? "flat" : "ghost"}
                    aria-pressed={!!on[k]}
                    onClick={() => setOn((s) => ({ ...s, [k]: !s[k] }))}
                  >
                    {k}
                  </Button>
                ))}
                <ToolbarSeparator />
                <Button size="sm" variant="ghost">
                  Link
                </Button>
                <Button size="sm" variant="ghost">
                  Image
                </Button>
                <ToolbarSeparator />
                <Button size="sm" variant="ghost" disabled>
                  Undo
                </Button>
              </Toolbar>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Toolbar" />
      </Section>
    </div>
  );
};

export default ToolbarDocs;
