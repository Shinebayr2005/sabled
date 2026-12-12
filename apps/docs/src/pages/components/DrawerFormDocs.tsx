import { useState } from "react";
import { DrawerForm, Input, Button } from "sabled";
import { Example, Section, PropTable } from "../../components/DocComponents";
export default function DrawerFormDocs() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Ana");
  return (
    <>
      <Section title="Basic Usage">
        <Example
          className="flex justify-center"
          playground="DrawerForm"
          code={
            'import { useState } from "react";\nimport {DrawerForm,Input,Button} from "sabled";\nexport default function Demo() {\n  const [open, setOpen] = useState(false);\n  const [name, setName] = useState("Ana");\n  return (\n    <>\n      <Button onClick={() => setOpen(true)}>Edit {name}</Button>\n      <DrawerForm\n        open={open}\n        onOpenChange={setOpen}\n        title="Customer"\n        onSave={async (values) => {\n          const next = String(values.name).trim();\n          if (next.length < 3)\n            return { name: "Use at least 3 characters" };\n          setName(next);\n        }}\n      >\n        <Input\n          name="name"\n          label="Name"\n          required\n          defaultValue={name}\n        />\n      </DrawerForm>\n    </>\n  );\n}\n'
          }
        >
          {(props) => (
            <>
              <Button onClick={() => setOpen(true)}>Edit {name}</Button>
              <DrawerForm
                {...props}
                open={open}
                onOpenChange={setOpen}
                title="Customer"
                onSave={async (values) => {
                  const next = String(values.name).trim();
                  if (next.length < 3) return { name: "Use at least 3 characters" };
                  setName(next);
                }}
              >
                <Input name="name" label="Name" required defaultValue={name} />
              </DrawerForm>
            </>
          )}
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="DrawerForm" />
      </Section>
    </>
  );
}
