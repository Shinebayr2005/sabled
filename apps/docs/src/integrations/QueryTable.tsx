import { useCallback, useState } from "react";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { DataTable, type DataPage, type DataQuery } from "sabled";

interface Order {
  id: string;
  customer: string;
  total: number;
}

// A pretend server: it filters, sorts and cuts one page. Replace it with fetch.
const names = ["Ada", "Bat", "Chen", "Dulma", "Emil", "Farah"];
const orders: Order[] = Array.from({ length: 23 }, (_, i) => ({
  id: String(i + 1),
  customer: `${names[i % names.length]} ${i + 1}`,
  total: ((i * 37) % 90) + 10,
}));
async function fetchOrders({ page, pageSize, search, sort }: DataQuery): Promise<DataPage<Order>> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const rows = orders.filter((o) => o.customer.toLowerCase().includes(search.toLowerCase()));
  if (sort) {
    const key = sort.column as keyof Order;
    const sign = sort.direction === "descending" ? -1 : 1;
    rows.sort((a, b) => (a[key] < b[key] ? -sign : a[key] > b[key] ? sign : 0));
  }
  return { rows: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length };
}

const columns = [
  { key: "customer", title: "Customer", sortable: true },
  { key: "total", title: "Total", sortable: true, align: "end" as const },
];

function Orders({ load }: { load: typeof fetchOrders }) {
  const client = useQueryClient();
  // DataTable owns page, search and sort. The query cache answers a page it
  // has already seen, so going back does not ask the server again.
  const loadPage = useCallback(
    (query: DataQuery) =>
      client.fetchQuery({
        queryKey: ["orders", query],
        queryFn: () => load(query),
        staleTime: 30_000,
      }),
    [client, load],
  );
  return (
    <DataTable
      aria-label="Orders"
      columns={columns}
      loadPage={loadPage}
      pageSize={5}
      paginationProps={{ "aria-label": "Order pages" }}
    />
  );
}

export default function QueryTable() {
  const [client] = useState(() => new QueryClient());
  const [requests, setRequests] = useState(0);
  const load = useCallback((query: DataQuery) => {
    setRequests((n) => n + 1);
    return fetchOrders(query);
  }, []);
  return (
    <QueryClientProvider client={client}>
      <Orders load={load} />
      <p className="mt-3 text-sm">
        Server requests: <output aria-label="Server requests">{requests}</output>
      </p>
    </QueryClientProvider>
  );
}
