import { Button, Dropdown } from "sabled";

export default function RowActions({ act }: { act: (key: string) => void }) {
  return (
    <Dropdown
      items={[
        { key: "edit", label: "Edit" },
        { key: "duplicate", label: "Duplicate" },
        { key: "delete", label: "Delete" },
      ]}
      onAction={act}
    >
      <Button>Actions</Button>
    </Dropdown>
  );
}
