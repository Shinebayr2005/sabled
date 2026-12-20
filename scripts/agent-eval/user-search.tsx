import { useState } from "react";
import { Input, Table } from "sabled";

interface User {
  id: number;
  name: string;
  email: string;
}

export default function Users({ users }: { users: User[] }) {
  const [query, setQuery] = useState("");
  const shown = users.filter((u) => u.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <Input label="Search" value={query} onValueChange={setQuery} />
      <Table
        aria-label="Users"
        rowKey="id"
        data={shown}
        emptyContent="No users"
        columns={[
          { key: "name", title: "Name", dataIndex: "name" },
          { key: "email", title: "Email", dataIndex: "email" },
        ]}
      />
    </>
  );
}
