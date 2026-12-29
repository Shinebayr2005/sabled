import { useState } from "react";
import { Avatar, Checkbox, Chip, Pagination, Table } from "sabled";
import type { SortDescriptor, TableColumn } from "sabled";
import { Callout, Example, PropTable, Section } from "../../components/DocComponents";
import { Playground } from "../../components/Playground";
import { Tx } from "../../Tx";
import OrderQueue from "../../components/OrderQueue";
import orderSource from "../../components/OrderQueue.tsx?raw";
import { useLang } from "../../i18n";

const people = ["Ada Lovelace", "Alan Turing", "Grace Hopper", "Linus Torvalds"];
const visitColumns: TableColumn<Visit>[] = [
  { key: "id", title: "Visit", width: 110, sortable: true },
  { key: "name", title: "Visitor", sortable: true },
  { key: "minutes", title: "Minutes", width: 120, align: "end", sortable: true },
];
interface Visit {
  id: number;
  name: string;
  minutes: number;
}
const makeVisits = (): Visit[] =>
  Array.from({ length: 100_000 }, (_, i) => ({
    id: i + 1,
    name: people[(i * 7) % 4],
    minutes: (i * 37) % 120,
  }));

function Visits() {
  const [visits] = useState(makeVisits);
  return (
    <Table
      aria-label="Visits"
      virtual
      className="max-h-80"
      columns={visitColumns}
      data={visits}
      selectionMode="multiple"
    />
  );
}

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "invited" | "suspended";
  joined: string;
}

const members: Member[] = [
  {
    id: "1",
    name: "Ada Lovelace",
    email: "ada@example.com",
    role: "Owner",
    status: "active",
    joined: "2024-02-10",
  },
  {
    id: "2",
    name: "Grace Hopper",
    email: "grace@example.com",
    role: "Admin",
    status: "active",
    joined: "2024-05-21",
  },
  {
    id: "3",
    name: "Alan Turing",
    email: "alan@example.com",
    role: "Developer",
    status: "invited",
    joined: "2025-01-03",
  },
  {
    id: "4",
    name: "Katherine Johnson",
    email: "katherine@example.com",
    role: "Analyst",
    status: "active",
    joined: "2024-11-17",
  },
  {
    id: "5",
    name: "Dennis Ritchie",
    email: "dennis@example.com",
    role: "Developer",
    status: "suspended",
    joined: "2023-09-08",
  },
  {
    id: "6",
    name: "Margaret Hamilton",
    email: "margaret@example.com",
    role: "Admin",
    status: "active",
    joined: "2025-03-29",
  },
];

const statusColor = { active: "success", invited: "warning", suspended: "danger" } as const;

const columns: TableColumn<Member>[] = [
  {
    key: "name",
    title: "Member",
    sortable: true,
    render: (m) => (
      <div className="flex min-w-0 items-center gap-2">
        <Avatar name={m.name} size="sm" />
        <div className="flex min-w-0 flex-col">
          <span className="font-medium">{m.name}</span>
          <span className="text-tiny text-default-600">{m.email}</span>
        </div>
      </div>
    ),
  },
  { key: "role", title: "Role", sortable: true },
  {
    key: "status",
    title: "Status",
    render: (m) => (
      <Chip size="sm" variant="flat" color={statusColor[m.status]} className="capitalize">
        {m.status}
      </Chip>
    ),
  },
  {
    key: "joined",
    title: "Joined",
    sortable: true,
    align: "end",
    render: (m) => <span className="whitespace-nowrap tabular-nums">{m.joined}</span>,
  },
];

const Selectable = () => {
  const [selected, setSelected] = useState<string[]>(["2"]);
  return (
    <div className="flex w-full flex-col gap-3">
      <Table
        aria-label="Team members"
        columns={columns}
        data={members.slice(0, 4)}
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        disabledKeys={["1"]}
      />
      <p className="text-sm text-ink-muted">
        Selected: <code>{selected.join(", ") || "none"}</code>
      </p>
    </div>
  );
};

const PAGE = 3;
const Paged = () => {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortDescriptor>({ column: "joined", direction: "descending" });
  // sort the whole list, then cut the page (here on the client; usually on the server)
  const sorted = [...members].sort((a, b) => {
    const k = sort.column as keyof Member;
    const r = String(a[k]).localeCompare(String(b[k]));
    return sort.direction === "ascending" ? r : -r;
  });
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <Table
        aria-label="Members, paged"
        columns={columns}
        data={sorted.slice((page - 1) * PAGE, page * PAGE)}
        sortDescriptor={sort}
        onSortChange={(s) => {
          setSort(s);
          setPage(1);
        }}
        manualSort
      />
      <Pagination total={Math.ceil(members.length / PAGE)} page={page} onChange={setPage} />
    </div>
  );
};

const Loading = () => {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex w-full flex-col gap-3">
      <Checkbox checked={loading} onValueChange={setLoading}>
        Loading
      </Checkbox>
      <Table
        aria-label="Invoices"
        columns={[
          { key: "number", title: "Invoice" },
          { key: "amount", title: "Amount", align: "end" },
        ]}
        data={[]}
        loading={loading}
        emptyContent="No invoices yet. They appear here after your first payment."
      />
    </div>
  );
};

interface Order {
  id: string;
  customer: string;
  items: { name: string; quantity: number; price: number }[];
  note?: string;
}

const orders: Order[] = [
  {
    id: "A-1042",
    customer: "Ada Lovelace",
    items: [
      { name: "Standing desk", quantity: 1, price: 480 },
      { name: "Desk lamp", quantity: 2, price: 35 },
    ],
  },
  {
    id: "A-1043",
    customer: "Alan Turing",
    items: [{ name: "Office chair", quantity: 1, price: 260 }],
    note: "Payment is overdue",
  },
  { id: "A-1044", customer: "Grace Hopper", items: [] },
];

const orderTotal = (order: Order) =>
  order.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
const money = (n: number) => `$${n.toLocaleString("en-US")}`;

const orderColumns: TableColumn<Order>[] = [
  { key: "id", title: "Order" },
  { key: "customer", title: "Customer" },
  {
    key: "total",
    title: "Total",
    align: "end",
    sorter: (a, b) => orderTotal(a) - orderTotal(b),
    render: (order) => <span className="tabular-nums">{money(orderTotal(order))}</span>,
  },
];

const OrderItems = ({ order }: { order: Order }) => (
  <ul className="m-0 flex list-none flex-col gap-1 p-0">
    {order.items.map((item) => (
      <li key={item.name} className="flex justify-between gap-4">
        <span>
          {item.quantity} × {item.name}
        </span>
        <span className="tabular-nums">{money(item.quantity * item.price)}</span>
      </li>
    ))}
  </ul>
);

const TableDocs = () => (
  <div>
    <Section title="Playground">
      <Playground
        of="Table"
        component={Table as never}
        include={["selectionMode", "striped", "compact", "loading", "removeWrapper"]}
        fixedProps={{ "aria-label": "Team members", columns, data: members.slice(0, 4) }}
        fixedCode={['aria-label="Team members"', "columns={columns}", "data={members}"]}
        frame={(n) => <div className="w-full">{n}</div>}
      />
    </Section>

    <Section title="Basic Usage">
      <Example
        code={`const columns: TableColumn<Member>[] = [
  {
    key: "name",
    title: "Member",
    sortable: true,
    render: (m) => <User name={m.name} email={m.email} />,
  },
  { key: "role", title: "Role", sortable: true },
  { key: "status", title: "Status", render: (m) => <Chip color={statusColor[m.status]}>{m.status}</Chip> },
  {
    key: "joined",
    title: "Joined",
    sortable: true,
    align: "end",
    render: (m) => <span className="whitespace-nowrap">{m.joined}</span>,
  },
];

<Table aria-label="Team members" columns={columns} data={members} />`}
      >
        <Table aria-label="Team members" columns={columns} data={members} />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>dataIndex</code> эсвэл <code>render</code> дамжуулаагүй бол багана{" "}
              <code>row[key]</code>-ийг харуулна. Мөрүүд <code>key</code> эсвэл <code>id</code>{" "}
              талбараар, эсвэл <code>rowKey</code>-ээр түлхүүрлэгдэнэ. Нарийн дэлгэц дээр хүснэгт
              хажуу тийш гүйлгэгдэж, keyboard хэрэглэгч ч гүйлгэж чадахаар Tab-ын зогсоол болно.
            </>
          }
        >
          A column shows <code>row[key]</code> unless you pass <code>dataIndex</code> or{" "}
          <code>render</code>. Rows are keyed by their <code>key</code> or <code>id</code> field, or
          by <code>rowKey</code>. On narrow screens the table scrolls sideways and becomes a Tab
          stop so keyboard users can scroll it too.
        </Tx>
      </p>
    </Section>

    <OrderExample />
    <Section title="Sorting">
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Багануудыг <code>sortable</code> гэж тэмдэглэ (эсвэл <code>sorter</code> функц өг),
              тэгвэл гарчиг товч болно. Утгууд тоо, огноо эсвэл тооны байгалийн дараалалтай текст
              хэлбэрээр харьцуулагдана. Гарчгууд төлөвөө <code>aria-sort</code>-оор мэдээлнэ.
            </>
          }
        >
          Mark columns <code>sortable</code> (or give a <code>sorter</code> function) and the header
          becomes a button. Values compare as numbers, dates or text with natural number order.
          Headers report their state with <code>aria-sort</code>.
        </Tx>
      </p>
      <Callout title="Sorting on the server">
        <Tx
          mn={
            <>
              <code>manualSort</code> дамжуулбал хүснэгт зөвхөн <code>onSortChange</code>-ийг
              мэдээлнэ: эрэмбэлсэн мөрүүдийг өөрөө тат. Доорх хуудаслалтын жишээ ингэж ажилладаг.
              Клиент талын хуудаслалтад ч ашигла: хүснэгт зөвхөн өгсөн мөрүүдээ эрэмбэлдэг тул
              эхлээд бүх жагсаалтыг эрэмбэлээд нэг хуудсыг дамжуул.
            </>
          }
        >
          Pass <code>manualSort</code> and the table only reports <code>onSortChange</code>: fetch
          the sorted rows yourself. The paging example below works this way. Use it for client-side
          paging too: the table only sorts the rows it is given, so sort the whole list first and
          pass one page.
        </Tx>
      </Callout>
    </Section>

    <Section title="Selection">
      <Example
        code={`const [selected, setSelected] = useState(["2"]);

<Table
  aria-label="Team members"
  columns={columns}
  data={members}
  selectionMode="multiple"
  selectedKeys={selected}
  onSelectionChange={setSelected}
  disabledKeys={["1"]}
/>`}
      >
        <Selectable />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Мөр дээр дарахад сонгогдоно/болиулна (нүдэн доторх холбоос, товч ажилласаар). Гарчгийн
              checkbox сонгож болох бүх мөрийг сонгох ба зарим нь л сонгогдсон үед зураас харуулна.
              Мөрийг нээхийн тулд оронд нь <code>onRowAction</code> ашигла; сонгох, нээх хоёр
              хоёулаа хэрэгтэй бол <code>{"selectOnRowClick={false}"}</code> нэмнэ. Тэгвэл зөвхөн
              checkbox сонгоно.
            </>
          }
        >
          Clicking a row toggles it (links and buttons inside cells keep working). The header
          checkbox selects every row that can be selected, and shows a dash when only some are. Use{" "}
          <code>onRowAction</code> instead to open a row. To have both, add{" "}
          <code>{"selectOnRowClick={false}"}</code>: a click opens the row and only the checkbox
          selects it.
        </Tx>
      </p>
    </Section>

    <Section title="Expandable rows">
      <Example
        code={`<Table
  aria-label="Orders"
  columns={columns}
  data={orders}
  expandedRowRender={(order) => <OrderItems order={order} />}
  rowExpandable={(order) => order.items.length > 0}
/>`}
      >
        <Table
          aria-label="Orders with items"
          columns={orderColumns}
          data={orders}
          expandedRowRender={(order) => <OrderItems order={order} />}
          rowExpandable={(order) => order.items.length > 0}
        />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Мөр бүр дэлгэрэнгүйгээ нээх, хаах товчтой болно. Дэлгэрэнгүйд өөр <code>Table</code> ч
              байж болно. Аль мөр нээлттэйг өөрөө удирдах бол <code>expandedKeys</code>,{" "}
              <code>onExpandedChange</code>-ийг хамт өг.
            </>
          }
        >
          Each row gets a button that opens and closes its details, which can hold another{" "}
          <code>Table</code>. Pass <code>expandedKeys</code> with <code>onExpandedChange</code> to
          control which rows are open.
        </Tx>
      </p>
    </Section>

    <Section title="Totals and footer">
      <Example
        code={`<Table
  aria-label="Orders"
  columns={columns}
  data={orders}
  summary={(rows) => ({
    id: "Total",
    total: money(rows.reduce((sum, order) => sum + orderTotal(order), 0)),
  })}
  footer="Prices include VAT."
/>`}
      >
        <Table
          aria-label="Orders with a total"
          columns={orderColumns}
          data={orders}
          summary={(rows) => ({
            id: "Total",
            total: money(rows.reduce((sum, order) => sum + orderTotal(order), 0)),
          })}
          footer="Prices include VAT."
        />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>summary</code> нь харагдаж буй мөрүүдийг аваад баганын <code>key</code> бүрд нүд
              буцаана. Хэд хэдэн мөр хэрэгтэй бол массив буцаа. Хуудасласан үед зөвхөн тухайн
              хуудасны мөрүүд ирнэ, тиймээс нийт дүнг серверээс аваарай.
            </>
          }
        >
          <code>summary</code> gets the rows shown and returns a cell for each column{" "}
          <code>key</code>. Return an array for several lines. With paging it only gets the rows of
          that page, so take the overall total from your server.
        </Tx>
      </p>
    </Section>

    <Section title="Rows, header and sort order">
      <Example
        code={`<Table
  aria-label="Orders"
  columns={columns}
  data={orders}
  rowClassName={(order) => (order.note ? "bg-warning/10" : undefined)}
  sortDirections={["descending", "ascending"]}
/>

<Table aria-label="Newest orders" columns={columns} data={orders} showHeader={false} compact />`}
      >
        <div className="flex w-full flex-col gap-4">
          <Table
            aria-label="Orders, late ones marked"
            columns={orderColumns}
            data={orders}
            rowClassName={(order) => (order.note ? "bg-warning/10" : undefined)}
            sortDirections={["descending", "ascending"]}
          />
          <Table
            aria-label="Newest orders"
            columns={orderColumns}
            data={orders}
            showHeader={false}
            compact
          />
        </div>
      </Example>
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              Зөвхөн өнгөөр бүү ялга: төлөвийг нүдэнд бичгээр нь бас харуул.{" "}
              <code>sortDirections</code>-ийг нэг баганад ч өгч болно. Гарчгийг нуусан ч дэлгэц
              уншигч баганын нэрийг уншина.
            </>
          }
        >
          Don't rely on color alone: also write the state in a cell. <code>sortDirections</code> can
          be set on one column too. With the header hidden, screen readers still read the column
          names.
        </Tx>
      </p>
    </Section>

    <Section title="Thousands of rows">
      <Example
        code={`// 100,000 rows
<Table
  aria-label="Visits"
  virtual
  className="max-h-80"
  columns={[
    { key: "id", title: "Visit", width: 110, sortable: true },
    { key: "name", title: "Visitor", sortable: true },
    { key: "minutes", title: "Minutes", width: 120, align: "end", sortable: true },
  ]}
  data={visits}
  selectionMode="multiple"
/>`}
      >
        <Visits />
      </Example>
      <p className="leading-relaxed text-ink-muted">
        <Tx
          mn={
            <>
              <code>virtual</code> зөвхөн харагдаж буй мөрүүдийг зурдаг тул 100,000 мөр ч шууд
              нээгдэнэ. Эрэмбэлэх, сонгох, дэлгэх нь бүх мөрд үйлчилнэ. Мөрийн өндөр өөр өөр байж
              болно. Хөтчийн хуудаснаас хайх (Ctrl+F) зөвхөн зурагдсан мөрийг олдог тул хэдэн зуун
              мөрд энгийн хүснэгт нь дээр.
            </>
          }
        >
          <code>virtual</code> draws only the rows in view, so even 100,000 open at once. Sorting,
          selection and details still work on all of them, and rows can have different heights. The
          browser&apos;s own search (Ctrl+F) finds only the rows that are drawn, so keep an ordinary
          table for a few hundred.
        </Tx>
      </p>
    </Section>

    <Section title="With pagination">
      <Example
        code={`<Table
  aria-label="Members"
  columns={columns}
  data={pageOfRows}
  sortDescriptor={sort}
  onSortChange={(s) => { setSort(s); setPage(1); }}
  manualSort
/>
<Pagination total={pageCount} page={page} onChange={setPage} />`}
      >
        <Paged />
      </Example>
    </Section>

    <Section title="Loading and empty">
      <Example
        code={`<Table
  aria-label="Invoices"
  columns={columns}
  data={invoices}
  loading={isLoading}
  emptyContent="No invoices yet. They appear here after your first payment."
/>`}
      >
        <Loading />
      </Example>
    </Section>

    <Section title="Striped and compact">
      <Example
        code={`<Table aria-label="Members" columns={columns} data={members} striped compact />`}
      >
        <Table aria-label="Members, compact" columns={columns} data={members} striped compact />
      </Example>
    </Section>

    <Section title="API Reference">
      <PropTable of="Table" />
    </Section>
  </div>
);

function OrderExample() {
  const mn = useLang() === "mn";
  return (
    <Section title="Order approval">
      <p>
        {mn
          ? "Туршилтын өгөгдөл ашиглана. Сервертэй холбохдоо onApprove-д захиалгын дугаараар ажиллах async функц өгнө."
          : "Uses sample data. Pass an async onApprove(id) to save changes on your server."}
      </p>
      <Example code={orderSource}>
        <OrderQueue mn={mn} />
      </Example>
    </Section>
  );
}

export default TableDocs;
