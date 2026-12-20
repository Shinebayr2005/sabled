import { Button, Dropdown, DropdownMenu } from "sabled";

export default function RowActions({ act }: { act: (key: string) => void }) {
  return (
    <Dropdown
      items={[
        { key: "edit", label: "Edit" },
        { key: "duplicate", label: "Duplicate" },
        { key: "delete", label: "Delete" },
      ]}
      onAction={act}
      closeOnSelect={false}
    >
      <Button>Actions</Button>
    </Dropdown>
  );
}
