import { useState } from "react";
import { Button, Popconfirm } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const PopconfirmDocs = () => {
  const [rows, setRows] = useState(["Invoice #1024", "Invoice #1025", "Invoice #1026"]);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx
            mn={
              <>
                Товчны хажууд гарах хөнгөн баталгаажуулалт. Focus OK руу очно; Escape эсвэл гадна
                дарах цуцална. Ачаалж буй товч харуулахын тулд onConfirm-оос promise буцаа.
              </>
            }
          >
            A lighter confirm next to the button. Focus goes to OK; Escape or a click outside
            cancels. Return a promise from onConfirm to show a loading button.
          </Tx>
        </p>
        <Example
          playground="Popconfirm"
          className="w-full"
          code={`<Popconfirm title="Delete this invoice?" description="This can't be undone." confirmColor="danger" onConfirm={remove}>\n  <Button>Delete</Button>\n</Popconfirm>`}
        >
          {(previewProps) => (
            <>
              <ul className="m-0 flex w-full max-w-md list-none flex-col gap-2 p-0">
                {rows.map((r) => (
                  <li
                    key={r}
                    className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-sm"
                  >
                    {r}
                    <Popconfirm
                      title="Delete this invoice?"
                      description="This can't be undone."
                      confirmText="Delete"
                      confirmColor="danger"
                      onConfirm={() =>
                        new Promise<void>((ok) =>
                          setTimeout(() => (setRows((x) => x.filter((y) => y !== r)), ok()), 600),
                        )
                      }
                      {...previewProps}
                    >
                      <Button size="sm" variant="ghost" color="danger">
                        Delete
                      </Button>
                    </Popconfirm>
                  </li>
                ))}
                {!rows.length && (
                  <Button
                    size="sm"
                    variant="flat"
                    onClick={() => setRows(["Invoice #1024", "Invoice #1025", "Invoice #1026"])}
                  >
                    Reset
                  </Button>
                )}
              </ul>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Popconfirm" />
      </Section>
    </div>
  );
};

export default PopconfirmDocs;
