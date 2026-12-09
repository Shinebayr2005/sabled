import { useMemo, useState } from "react";
import {
  Avatar,
  Button,
  Chip,
  DatePicker,
  Drawer,
  Dropdown,
  Form,
  Input,
  Pagination,
  Select,
  Switch,
  Table,
  confirm,
  message,
  notification,
  type FormErrors,
  type FormValues,
  type SortDescriptor,
  type TableColumn,
} from "sabled";
import {
  lastSeenText,
  makeUsers,
  ROLE_OPTIONS,
  TEAM_OPTIONS,
  type Role,
  type Status,
  type User,
} from "../data";

const PAGE_SIZE = 10;

const statusColor: Record<Status, "success" | "warning" | "danger"> = {
  active: "success",
  invited: "warning",
  suspended: "danger",
};

export default function Users({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (q: string) => void;
}) {
  const [users, setUsers] = useState<User[]>(() => makeUsers());
  const [role, setRole] = useState<string>("all");
  const [onlyActive, setOnlyActive] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  // Sort the whole list, then page it: Table's own sort only sees the rows
  // it is given, which here is one page (hence manualSort below).
  const [sort, setSort] = useState<SortDescriptor | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter(
      (u) =>
        (role === "all" || u.role === role) &&
        (!onlyActive || u.status === "active") &&
        (!q || u.name.toLowerCase().includes(q) || u.email.includes(q)),
    );
  }, [users, query, role, onlyActive]);

  const sorted = useMemo(() => {
    if (!sort) return filtered;
    const k = sort.column as keyof User;
    const dir = sort.direction === "ascending" ? 1 : -1;
    return [...filtered].sort((a, b) => (a[k] > b[k] ? dir : a[k] < b[k] ? -dir : 0));
  }, [filtered, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const remove = async (ids: string[]) => {
    const ok = await confirm({
      title: ids.length === 1 ? "Delete this user?" : `Delete ${ids.length} users?`,
      content: "They lose access right away. This can't be undone.",
      confirmText: "Delete",
      type: "danger",
    });
    if (!ok) return;
    const gone = users.filter((u) => ids.includes(u.id));
    setUsers((us) => us.filter((u) => !ids.includes(u.id)));
    setSelected((s) => s.filter((id) => !ids.includes(id)));
    notification.success({
      key: "deleted",
      title: ids.length === 1 ? "User deleted" : `${ids.length} users deleted`,
      action: (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setUsers((us) => [...gone, ...us]);
            notification.close("deleted");
          }}
        >
          Undo
        </Button>
      ),
    });
  };

  const columns: TableColumn<User>[] = [
    {
      key: "name",
      title: "Name",
      sortable: true,
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar name={u.name} size="sm" />
          <div className="min-w-0">
            <div className="truncate font-medium">{u.name}</div>
            <div className="truncate text-xs text-zinc-500">{u.email}</div>
          </div>
        </div>
      ),
    },
    { key: "team", title: "Team", sortable: true },
    {
      key: "role",
      title: "Role",
      sortable: true,
      render: (u) => <span className="capitalize">{u.role}</span>,
    },
    {
      key: "status",
      title: "Status",
      render: (u) => (
        <Chip size="sm" variant="dot" color={statusColor[u.status]}>
          {u.status}
        </Chip>
      ),
    },
    {
      key: "lastSeen",
      title: "Last seen",
      sortable: true,
      align: "end",
      render: (u) => <span className="tabular-nums text-zinc-500">{lastSeenText(u.lastSeen)}</span>,
    },
    {
      key: "actions",
      title: <span className="sr-only">Actions</span>,
      align: "end",
      width: 56,
      render: (u) => (
        <Dropdown
          aria-label={`Actions for ${u.name}`}
          placement="bottom-end"
          items={[
            { key: "edit", label: "Edit" },
            { key: "resend", label: "Resend invite", disabled: u.status !== "invited" },
            { type: "divider" },
            { key: "delete", label: "Delete", color: "danger" },
          ]}
          onAction={(key) => {
            if (key === "edit") setEditing(u);
            if (key === "resend") message.success(`Invite sent to ${u.email}`);
            if (key === "delete") void remove([u.id]);
          }}
        >
          <Button iconOnly size="sm" variant="ghost" aria-label={`Actions for ${u.name}`}>
            ⋯
          </Button>
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
          <p className="text-sm text-zinc-500">{filtered.length} people in your workspace</p>
        </div>
        <Button color="primary" onClick={() => setCreating(true)}>
          Invite user
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          aria-label="Filter by name or email"
          placeholder="Name or email"
          value={query}
          onValueChange={(v) => {
            onQueryChange(v);
            setPage(1);
          }}
          clearable
          className="w-64"
        />
        <Select
          aria-label="Role"
          value={role}
          onChange={(v) => {
            setRole(String(v));
            setPage(1);
          }}
          options={[
            { value: "all", label: "All roles" },
            ...ROLE_OPTIONS.map(({ value, label }) => ({ value, label })),
          ]}
        />
        <Switch checked={onlyActive} onValueChange={setOnlyActive} size="sm">
          Active only
        </Switch>
        {selected.length > 0 && (
          <Button
            color="danger"
            variant="flat"
            className="ml-auto"
            onClick={() => void remove(selected)}
          >
            Delete {selected.length}
          </Button>
        )}
      </div>

      <Table
        aria-label="Users"
        columns={columns}
        data={rows}
        rowKey="id"
        manualSort
        sortDescriptor={sort}
        onSortChange={(s) => {
          setSort(s);
          setPage(1);
        }}
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        onRowAction={(_, u) => setEditing(u)}
        emptyContent="No users match these filters"
        stickyHeader
      />

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-zinc-500">
          Page {current} of {pages}
        </p>
        <Pagination
          aria-label="Users pages"
          total={pages}
          page={current}
          onChange={setPage}
          showControls
        />
      </div>

      <UserDrawer
        open={creating || editing !== null}
        user={editing}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        onSave={(u) => {
          setUsers((us) =>
            us.some((x) => x.id === u.id) ? us.map((x) => (x.id === u.id ? u : x)) : [u, ...us],
          );
          message.success(editing ? "Changes saved" : `Invite sent to ${u.email}`);
          setCreating(false);
          setEditing(null);
        }}
      />
    </div>
  );
}

function UserDrawer({
  open,
  user,
  onClose,
  onSave,
}: {
  open: boolean;
  user: User | null;
  onClose: () => void;
  onSave: (u: User) => void;
}) {
  const validate = (v: FormValues): FormErrors => {
    const errors: FormErrors = {};
    if (!String(v.email ?? "").endsWith("@acme.dev")) errors.email = "Use an @acme.dev address";
    return errors;
  };
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={user ? `Edit ${user.name}` : "Invite user"}
      size="md"
    >
      <Form
        key={user?.id ?? "new"}
        className="flex flex-col gap-4"
        validate={validate}
        onSubmit={async (v) => {
          await new Promise((r) => setTimeout(r, 600));
          onSave({
            id: user?.id ?? `u${Date.now()}`,
            name: String(v.name),
            email: String(v.email),
            role: v.role as Role,
            team: String(v.team),
            status: user?.status ?? "invited",
            joined:
              v.joined instanceof Date
                ? v.joined.toISOString().slice(0, 10)
                : String(v.joined ?? ""),
            lastSeen: user?.lastSeen ?? 0,
          });
        }}
      >
        <Input
          label="Full name"
          name="name"
          required
          defaultValue={user?.name}
          autoComplete="off"
        />
        <Input label="Email" name="email" type="email" required defaultValue={user?.email} />
        <Select
          label="Role"
          name="role"
          required
          fullWidth
          defaultValue={user?.role}
          options={ROLE_OPTIONS}
        />
        <Select
          label="Team"
          name="team"
          required
          fullWidth
          searchable
          defaultValue={user?.team}
          options={TEAM_OPTIONS}
        />
        <DatePicker
          label="Start date"
          name="joined"
          defaultValue={user ? new Date(user.joined) : null}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" color="primary">
            {user ? "Save changes" : "Send invite"}
          </Button>
        </div>
      </Form>
    </Drawer>
  );
}
