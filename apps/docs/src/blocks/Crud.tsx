import { useState } from "react";
import { Button, Drawer, Input, Select, Switch, Table, confirm, message } from "sabled";

interface Member {
  id: string;
  name: string;
  email: string;
  role: "admin" | "editor" | "viewer";
  active: boolean;
}

const seed: Member[] = [
  { id: "1", name: "Ada Lovelace", email: "ada@example.com", role: "admin", active: true },
  { id: "2", name: "Grace Hopper", email: "grace@example.com", role: "editor", active: true },
  { id: "3", name: "Alan Turing", email: "alan@example.com", role: "viewer", active: false },
];

const blank: Member = { id: "", name: "", email: "", role: "viewer", active: true };

/**
 * Create, read, update and delete: a searchable table, a drawer form that
 * validates before saving, and a confirmation before anything is deleted.
 * Swap the state updates for calls to your API.
 */
export default function Crud({ mn = false }: { mn?: boolean }) {
  const t = (en: string, mnText: string) => (mn ? mnText : en);
  const [members, setMembers] = useState(seed);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Member | null>(null);
  const [tried, setTried] = useState(false);

  const roles = [
    { value: "admin", label: t("Admin", "Админ") },
    { value: "editor", label: t("Editor", "Засварлагч") },
    { value: "viewer", label: t("Viewer", "Үзэгч") },
  ];
  const shown = members.filter((m) =>
    (m.name + " " + m.email).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const nameError = tried && !draft?.name.trim() ? t("Enter a name", "Нэр оруулна уу") : undefined;
  const emailError =
    tried && !/^\S+@\S+\.\S+$/.test(draft?.email ?? "")
      ? t("Enter an email like name@example.com", "name@example.com хэлбэрийн и-мэйл оруулна уу")
      : undefined;

  const open = (member: Member) => {
    setTried(false);
    setDraft(member);
  };
  const save = () => {
    setTried(true);
    if (!draft || !draft.name.trim() || !/^\S+@\S+\.\S+$/.test(draft.email)) return;
    if (draft.id) setMembers((all) => all.map((m) => (m.id === draft.id ? draft : m)));
    else setMembers((all) => [...all, { ...draft, id: String(Date.now()) }]);
    message.success(draft.id ? t("Saved", "Хадгаллаа") : t("Member added", "Гишүүн нэмлээ"));
    setDraft(null);
  };
  const remove = async (member: Member) => {
    const ok = await confirm({
      type: "danger",
      title: t(`Delete ${member.name}?`, `${member.name}-г устгах уу?`),
      content: t("They lose access right away.", "Тэр даруй хандах эрхээ алдана."),
      confirmText: t("Delete", "Устгах"),
      cancelText: t("Cancel", "Болих"),
    });
    if (!ok) return;
    setMembers((all) => all.filter((m) => m.id !== member.id));
    message.success(t("Deleted", "Устгалаа"));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "end" }}>
        <div style={{ flex: "1 1 220px" }}>
          <Input
            label={t("Search members", "Гишүүн хайх")}
            value={query}
            onValueChange={setQuery}
            clearable
          />
        </div>
        <Button color="primary" onClick={() => open(blank)}>
          {t("Add member", "Гишүүн нэмэх")}
        </Button>
      </div>
      <Table
        aria-label={t("Members", "Гишүүд")}
        rowKey="id"
        data={shown}
        emptyContent={t("No members match", "Тохирох гишүүн алга")}
        columns={[
          { key: "name", title: t("Name", "Нэр"), dataIndex: "name", sortable: true },
          { key: "email", title: t("Email", "И-мэйл"), dataIndex: "email" },
          {
            key: "role",
            title: t("Role", "Үүрэг"),
            render: (m) => roles.find((r) => r.value === m.role)?.label,
          },
          {
            key: "active",
            title: t("Status", "Төлөв"),
            render: (m) => (m.active ? t("Active", "Идэвхтэй") : t("Paused", "Түр зогссон")),
          },
          {
            key: "actions",
            title: t("Actions", "Үйлдэл"),
            align: "end",
            render: (m) => (
              <div style={{ display: "inline-flex", gap: 4 }}>
                <Button
                  size="sm"
                  variant="flat"
                  aria-label={t(`Edit ${m.name}`, `${m.name}-г засах`)}
                  onClick={() => open(m)}
                >
                  {t("Edit", "Засах")}
                </Button>
                <Button
                  size="sm"
                  variant="flat"
                  color="danger"
                  aria-label={t(`Delete ${m.name}`, `${m.name}-г устгах`)}
                  onClick={() => remove(m)}
                >
                  {t("Delete", "Устгах")}
                </Button>
              </div>
            ),
          },
        ]}
      />
      <Drawer
        open={draft !== null}
        onClose={() => setDraft(null)}
        title={draft?.id ? t("Edit member", "Гишүүн засах") : t("New member", "Шинэ гишүүн")}
        footer={
          <>
            <Button variant="flat" onClick={() => setDraft(null)}>
              {t("Cancel", "Болих")}
            </Button>
            <Button color="primary" type="submit" form="member-form">
              {t("Save", "Хадгалах")}
            </Button>
          </>
        }
      >
        {draft && (
          <form
            id="member-form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            <Input
              label={t("Name", "Нэр")}
              required
              value={draft.name}
              onValueChange={(name) => setDraft({ ...draft, name })}
              invalid={!!nameError}
              errorMessage={nameError}
            />
            <Input
              label={t("Email", "И-мэйл")}
              type="email"
              required
              value={draft.email}
              onValueChange={(email) => setDraft({ ...draft, email })}
              invalid={!!emailError}
              errorMessage={emailError}
            />
            <Select
              label={t("Role", "Үүрэг")}
              options={roles}
              value={draft.role}
              onValueChange={(role) => setDraft({ ...draft, role: role as Member["role"] })}
            />
            <Switch
              checked={draft.active}
              onValueChange={(active) => setDraft({ ...draft, active })}
            >
              {t("Active", "Идэвхтэй")}
            </Switch>
          </form>
        )}
      </Drawer>
    </div>
  );
}
