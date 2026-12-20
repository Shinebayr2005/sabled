import { useState } from "react";
import { Button, Checkbox, Drawer } from "sabled";

export default function Filters({ apply }: { apply: (filters: { onlyActive: boolean }) => void }) {
  const [open, setOpen] = useState(false);
  const [onlyActive, setOnlyActive] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Filters</Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Filters"
        footer={
          <Button
            color="primary"
            onClick={() => {
              apply({ onlyActive });
              setOpen(false);
            }}
          >
            Apply
          </Button>
        }
      >
        <Checkbox checked={onlyActive} onValueChange={setOnlyActive}>
          Only active
        </Checkbox>
      </Drawer>
    </>
  );
}
