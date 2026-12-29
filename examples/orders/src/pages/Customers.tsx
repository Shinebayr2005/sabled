import { useState } from "react";
import {
  Avatar,
  Button,
  Form,
  Input,
  Modal,
  Pagination,
  SearchInput,
  Select,
  Table,
  highlightParts,
  message,
  type FormErrors,
} from "sabled";
import { DISTRICTS, api, customers, type Customer } from "../api";
import { PlusIcon } from "../icons";

const SIZE = 8;

export default function Customers() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Partial<Customer> | null>(null);
  const [errors, setErrors] = useState<FormErrors>();
  const [busy, setBusy] = useState(false);
  const q = query.trim().toLocaleLowerCase("mn");
  const found = customers.filter(
    (c) => c.name.toLocaleLowerCase("mn").includes(q) || c.phone.includes(q),
  );
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Харилцагч</h1>
        <Button color="primary" startContent={<PlusIcon />} onClick={() => setEditing({})}>
          Харилцагч нэмэх
        </Button>
      </div>
      <SearchInput
        aria-label="Харилцагч хайх"
        placeholder="Нэр, утас"
        className="max-w-xs"
        value={query}
        onValueChange={(v) => {
          setQuery(v);
          setPage(1);
        }}
      />
      <Table
        aria-label="Харилцагч"
        rowKey="id"
        data={found.slice((page - 1) * SIZE, page * SIZE)}
        onRowAction={(_, c) => setEditing(c)}
        columns={[
          {
            key: "name",
            title: "Нэр",
            render: (c) => (
              <span className="flex items-center gap-2">
                <Avatar name={c.name} color="auto" size="sm" />
                <span>
                  {highlightParts(c.name, q).map((p, i) =>
                    p.match ? <mark key={i}>{p.text}</mark> : p.text,
                  )}
                </span>
              </span>
            ),
          },
          { key: "phone", title: "Утас", dataIndex: "phone" },
          { key: "email", title: "И-мэйл", dataIndex: "email" },
          { key: "district", title: "Дүүрэг", dataIndex: "district" },
        ]}
      />
      <Pagination
        total={Math.max(1, Math.ceil(found.length / SIZE))}
        page={page}
        onChange={setPage}
      />
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? "Харилцагч засах" : "Харилцагч нэмэх"}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Болих
            </Button>
            <Button type="submit" form="customer" color="primary" loading={busy}>
              Хадгалах
            </Button>
          </>
        }
      >
        <Form
          id="customer"
          className="grid gap-4"
          validationErrors={errors}
          onSubmit={async (v) => {
            setBusy(true);
            try {
              const errors = await api.saveCustomer({
                id: editing?.id,
                name: String(v.name),
                phone: String(v.phone),
                email: String(v.email),
                district: String(v.district),
              });
              setErrors(errors ?? undefined);
              if (errors) return;
              setEditing(null);
              message.success("Хадгаллаа");
            } catch (error) {
              message.error((error as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Input name="name" label="Нэр" required defaultValue={editing?.name} fullWidth />
          <Input
            name="phone"
            label="Утас"
            type="tel"
            pattern="\d{8}"
            title="8 оронтой дугаар"
            required
            defaultValue={editing?.phone}
            fullWidth
          />
          <Input name="email" label="И-мэйл" type="email" defaultValue={editing?.email} fullWidth />
          <Select
            name="district"
            label="Дүүрэг"
            required
            fullWidth
            defaultValue={editing?.district}
            options={DISTRICTS.map((d) => ({ value: d, label: d }))}
          />
        </Form>
      </Modal>
    </div>
  );
}
