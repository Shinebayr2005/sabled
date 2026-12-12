import { useState } from "react";
import { Transfer } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";
import { Tx } from "../../Tx";

const perms = [
  { value: "read", label: "Read projects", description: "See every project" },
  { value: "write", label: "Edit projects" },
  { value: "deploy", label: "Deploy" },
  { value: "billing", label: "Billing", description: "Invoices and plans" },
  { value: "members", label: "Manage members" },
  { value: "owner", label: "Transfer ownership", disabled: true },
  { value: "audit", label: "Audit log" },
];

const TransferDocs = () => {
  const [v, setV] = useState(["read"]);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          <Tx mn={<>Зүйлсийг чагтлаад сумаар шилжүүлэх эсвэл зүйл дээр давхар дарж шилжүүлнэ.</>}>
            Tick items and move them with the arrows, or double-click an item to move it.
          </Tx>
        </p>
        <Example
          playground="Transfer"
          className="w-full"
          code={`const [value, setValue] = useState(["read"]);

<Transfer options={perms} value={value} onValueChange={setValue} titles={["Available", "Granted"]} searchable />`}
        >
          {(previewProps) => (
            <>
              <Transfer
                options={perms}
                value={v}
                onValueChange={setV}
                titles={["Available", "Granted"]}
                searchable
                height={220}
                {...previewProps}
              />
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Transfer" />
      </Section>
    </div>
  );
};

export default TransferDocs;
