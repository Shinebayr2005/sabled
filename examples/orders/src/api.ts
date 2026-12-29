import type { DataPage, DataQuery } from "sabled";

export type Status = "new" | "paid" | "shipping" | "done" | "cancelled";
export interface Line {
  productId: string;
  quantity: number;
}
export interface Order {
  id: string;
  customerId: string;
  customer: string;
  phone: string;
  status: Status;
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  deliverOn: string | null;
  lines: Line[];
  total: number;
  note: string;
}
export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  district: string;
}
export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  active: boolean;
}

export const STATUS: Record<
  Status,
  { label: string; color: "default" | "primary" | "warning" | "success" | "danger" }
> = {
  new: { label: "Шинэ", color: "primary" },
  paid: { label: "Төлсөн", color: "warning" },
  shipping: { label: "Хүргэлтэд", color: "default" },
  done: { label: "Дууссан", color: "success" },
  cancelled: { label: "Цуцалсан", color: "danger" },
};
export const statuses = Object.keys(STATUS) as Status[];

export const day = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const toDate = (s: string) => new Date(s + "T00:00:00");

// the same data on every load, so a problem can be seen twice
let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)];

export const DISTRICTS = ["Баянгол", "Баянзүрх", "Сүхбаатар", "Хан-Уул", "Чингэлтэй"];

export let products: Product[] = [
  ["Ширээний чийдэн", 89000],
  ["Ажлын сандал", 429000],
  ["Дэвтэр, А5", 7500],
  ["Утасгүй хулгана", 65000],
  ["Дэлгэцийн тавиур", 118000],
  ["USB-C кабель, 2 м", 24900],
  ["Чихэвч, дуу тусгаарлагчтай", 389000],
  ["Цүнх, 16 инч", 156000],
].map(([name, price], i) => ({
  id: "p" + (i + 1),
  name: name as string,
  price: price as number,
  stock: Math.floor(random() * 60),
  active: i !== 6,
}));

const FAMILY = ["Бат", "Дорж", "Ганбаатар", "Энхтуяа", "Мөнх", "Пүрэв", "Сүхээ", "Цэрэн"];
const GIVEN = [
  "Анужин",
  "Тэмүүлэн",
  "Номин",
  "Билгүүн",
  "Сараа",
  "Оюунчимэг",
  "Хүслэн",
  "Төгөлдөр",
];
export let customers: Customer[] = Array.from({ length: 24 }, (_, i) => ({
  id: "c" + (i + 1),
  name: `${pick(FAMILY)}ын ${GIVEN[i % GIVEN.length]}`,
  phone: `${pick(["99", "88", "95", "80"])}${String(Math.floor(random() * 1e6)).padStart(6, "0")}`,
  email: `customer${i + 1}@example.com`,
  district: pick(DISTRICTS),
}));

export const totalOf = (lines: readonly Line[]) =>
  lines.reduce(
    (sum, l) => sum + l.quantity * (products.find((p) => p.id === l.productId)?.price ?? 0),
    0,
  );

const today = new Date();
let orders: Order[] = Array.from({ length: 236 }, (_, i) => {
  const c = pick(customers);
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - Math.floor(i / 4));
  const lines = Array.from({ length: 1 + Math.floor(random() * 3) }, () => ({
    productId: pick(products).id,
    quantity: 1 + Math.floor(random() * 4),
  }));
  return {
    id: "З-" + (1236 - i),
    customerId: c.id,
    customer: c.name,
    phone: c.phone,
    status: i < 8 ? pick(["new", "paid"] as const) : pick(statuses),
    date: day(d),
    deliverOn: random() > 0.3 ? day(new Date(d.getTime() + 2 * 864e5)) : null,
    lines,
    total: totalOf(lines),
    note: random() > 0.7 ? "Ирэхээс өмнө залгана уу." : "",
  };
});

/** Turn on in Settings to see how every screen takes a failing server. */
export const network = { failing: false, delay: 350 };

const wait = (signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(
      () => (network.failing ? reject(new Error("Сервер хариу өгсөнгүй")) : resolve()),
      network.delay,
    );
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

const matching = ({ search, sort, filters }: Omit<DataQuery, "page" | "pageSize">) => {
  const q = search.trim().toLocaleLowerCase("mn");
  const f = filters ?? {};
  const rows = orders.filter(
    (o) =>
      (!q || [o.id, o.customer, o.phone].some((v) => v.toLocaleLowerCase("mn").includes(q))) &&
      (!f.status || o.status === f.status) &&
      (!f.from || o.date >= String(f.from)) &&
      (!f.to || o.date <= String(f.to)) &&
      (f.min === undefined || o.total >= Number(f.min)),
  );
  if (sort) {
    const key = sort.column as "id" | "customer" | "date" | "total";
    const sign = sort.direction === "ascending" ? 1 : -1;
    rows.sort((a, b) =>
      key === "total"
        ? sign * (a.total - b.total)
        : sign * a[key].localeCompare(b[key], "mn", { numeric: true }),
    );
  }
  return rows;
};

export const api = {
  async login(email: string, password: string) {
    await wait();
    if (password !== "sabled") return { password: "Нууц үг буруу байна" };
    return { email };
  },
  async orders(query: DataQuery, signal: AbortSignal): Promise<DataPage<Order>> {
    await wait(signal);
    const rows = matching(query);
    const start = (query.page - 1) * query.pageSize;
    return { rows: rows.slice(start, start + query.pageSize), total: rows.length };
  },
  async allOrders() {
    await wait();
    return [...orders];
  },
  async saveOrder(order: Omit<Order, "id" | "total"> & { id?: string }) {
    await wait();
    const saved: Order = {
      ...order,
      id: order.id ?? "З-" + (Math.max(...orders.map((o) => Number(o.id.slice(2)))) + 1),
      total: totalOf(order.lines),
    };
    orders = order.id ? orders.map((o) => (o.id === saved.id ? saved : o)) : [saved, ...orders];
    return saved;
  },
  async setStatus(ids: readonly string[], status: Status) {
    await wait();
    orders = orders.map((o) => (ids.includes(o.id) ? { ...o, status } : o));
  },
  async removeOrders(ids: readonly string[]) {
    await wait();
    const removed = orders.filter((o) => ids.includes(o.id));
    orders = orders.filter((o) => !ids.includes(o.id));
    return () => {
      orders = [...removed, ...orders].sort(
        (a, b) => Number(b.id.slice(2)) - Number(a.id.slice(2)),
      );
    };
  },
  async saveCustomer(c: Omit<Customer, "id"> & { id?: string }) {
    await wait();
    if (customers.some((x) => x.id !== c.id && x.phone === c.phone))
      return { phone: "Энэ дугаар бүртгэлтэй байна" };
    customers = c.id
      ? customers.map((x) => (x.id === c.id ? { ...x, ...c, id: x.id } : x))
      : [{ ...c, id: "c" + Date.now() }, ...customers];
  },
  async saveProduct(id: string, change: Partial<Product>) {
    await wait();
    products = products.map((p) => (p.id === id ? { ...p, ...change } : p));
  },
};
