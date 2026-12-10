import { useState } from "react";
import { Burger } from "sabled";
import { Example, PropTable, Section } from "../../components/DocComponents";

const BurgerDocs = () => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Section title="Basic Usage">
        <p className="mb-4 text-sm text-ink-muted">
          Exposes aria-expanded; pass aria-controls with the id of the menu it opens.
        </p>
        <Example
          code={`const [open, setOpen] = useState(false);\n\n<Burger open={open} onOpenChange={setOpen} />`}
        >
          <div className="flex items-center gap-4">
            <Burger open={open} onOpenChange={setOpen} size="sm" />
            <Burger open={open} onOpenChange={setOpen} />
            <Burger open={open} onOpenChange={setOpen} size="lg" />
          </div>
        </Example>
      </Section>
      <Section title="API Reference">
        <PropTable of="Burger" />
      </Section>
    </div>
  );
};

export default BurgerDocs;
